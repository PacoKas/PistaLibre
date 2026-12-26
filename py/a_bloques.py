"""Pasa un programa de Python a bloques. Lo que no tiene bloque propio queda como bloque de Python con su texto."""
import ast, builtins, io, json, re, tokenize

FORMAS = []
LIB = {}
CONFIG = {"hub", "motg", "mot", "sen", "base", "crono", "gyro", "corr", "vel4", "vel2", "velg", "detec"}


def prepara(tabla):
    """Convierte cada forma de la tabla en un árbol para comparar."""
    FORMAS.clear(); tabla = json.loads(tabla)
    LIB.update({m: set(n.split()) for m, n in tabla["lib"]})
    for f in tabla["f"]:
        t = re.sub(r"\{(\w+)\}", r"_ph_\1", f["py"])
        if t in ("break", "continue"): t = "while x:\n    " + t
        if t.startswith("return"): t = "def f():\n    " + t
        m = ast.parse(t).body[0]
        if t.startswith(("while x", "def f()")): m = m.body[0]
        f["t"] = m.value if f["k"] != "s" else m
        FORMAS.append(f)


def limpia(n): return n.value if isinstance(n, ast.Await) else n


def casa(p, n, b):
    """¿El árbol n tiene la forma p? Apunta en b lo que va en cada hueco."""
    n = limpia(n)
    if n is None: return p is None
    if isinstance(p, ast.Name) and p.id.startswith("_ph_"): b[p.id[4:]] = n; return True
    if isinstance(p, str) and p.startswith("_ph_"): b[p[4:]] = n; return isinstance(n, str)
    if isinstance(p, list):
        if len(p) == 1 and isinstance(p[0], ast.Expr) and isinstance(p[0].value, ast.Name) and p[0].value.id in ("_ph_S", "_ph_E"):
            b[p[0].value.id[4:]] = n; return bool(n)
        return isinstance(n, list) and len(p) == len(n) and all(casa(x, y, b) for x, y in zip(p, n))
    if type(p) is not type(n): return False
    if isinstance(p, ast.AST): return all(casa(getattr(p, c, None), getattr(n, c, None), b) for c in p._fields if c not in ("ctx", "kind", "type_comment", "type_params"))
    return p == n


def pares(n):
    """a, b = 1, 2 → [(a, 1), (b, 2)], solo con valores fijos."""
    if len(n.targets) == 1 and isinstance(n.targets[0], ast.Tuple) and isinstance(n.value, ast.Tuple) and len(n.targets[0].elts) == len(n.value.elts) and all(isinstance(t, ast.Name) for t in n.targets[0].elts):
        if all(isinstance(v.operand if isinstance(v, ast.UnaryOp) else v, ast.Constant) for v in n.value.elts): return list(zip(n.targets[0].elts, n.value.elts))


def nombres(n, guarda):
    return {x.id for x in ast.walk(n) if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store) == guarda}


class Pasa:
    def __init__(self, code, equipo=""):
        self.lin = code.split("\n"); self.arbol = ast.parse(code); self.k = 0; self.equipo = equipo
        self.dev = {}; self.vars = {}; self.fn = {}; self.sueltas = False
        self.com, self.al = [], {}
        for t in tokenize.generate_tokens(io.StringIO(code).readline):
            if t.type == tokenize.COMMENT:
                s = t.string.lstrip("#").strip()
                if t.line[:t.start[1]].strip(): self.al[t.start[0]] = s
                else: self.com.append((t.start[0], t.start[1], s))
        self.usados = set()

    # ---- piezas ----
    def nuevo(self, t, n=None, **k):
        self.k += 1; b = {"type": t, "id": "L{}_{}".format(getattr(n, "lineno", 0), self.k)}
        b.update({a: v for a, v in k.items() if v}); return b
    def var(self, n):
        return {"id": self.vars.setdefault(n, "v_" + n)}
    def texto(self, n): return ast.get_source_segment("\n".join(self.lin), n) or ast.unparse(n)

    # ---- valores ----
    def valor(self, n):
        """Lo que va en un hueco: números y textos se pueden escribir ahí mismo; lo demás es un bloque."""
        n = limpia(n)
        x = n.operand if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub) else n
        if isinstance(x, ast.Constant) and type(x.value) in (int, float) and abs(x.value) < 1e15:
            return {"shadow": self.nuevo("num", n, fields={"N": x.value if x is n else -x.value})}
        if isinstance(n, ast.Constant) and type(n.value) is str and "\n" not in n.value:
            return {"shadow": self.nuevo("txt", n, fields={"T": n.value})}
        return {"block": self.expr(n)}
    def expr(self, n):
        n = limpia(n)
        for f in FORMAS:
            if f["k"] != "s":
                b = self.forma(f, n)
                if b: return b
        if isinstance(n, ast.Name) and n.id in self.dev: return self.nuevo("dev", n, fields={"N": n.id})
        if isinstance(n, ast.Name) and n.id in self.vars: return self.nuevo("dato", n, fields={"V": self.var(n.id)})
        if isinstance(n, ast.List) and not any(isinstance(e, ast.Starred) for e in n.elts):
            return self.nuevo("lst", n, extraState={"n": len(n.elts)}, inputs={"A{}".format(i): self.valor(e) for i, e in enumerate(n.elts)})
        if isinstance(n, ast.BoolOp) and len(n.values) > 2:
            m = ast.BoolOp(n.op, [ast.copy_location(ast.BoolOp(n.op, n.values[:-1]), n), n.values[-1]]); return self.expr(ast.copy_location(m, n))
        if self.llamable(n): return self.llama(n, "fe")
        return self.nuevo("pye", n, fields={"X": self.una(n)})
    def una(self, n):
        s = self.texto(n); return s if "\n" not in s else ast.unparse(n)
    def llamable(self, n):
        return isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and not n.keywords and not any(isinstance(a, ast.Starred) for a in n.args) and (n.func.id in self.fn or self.sueltas and n.func.id not in self.vars and n.func.id not in self.dev and not hasattr(builtins, n.func.id) and n.func.id[0].islower())
    def llama(self, n, t):
        p = self.fn.get(n.func.id, [])
        return self.nuevo(t, n, extraState={"f": n.func.id, "p": [p[i] if i < len(p) else "" for i in range(len(n.args))]}, inputs={"A{}".format(i): self.valor(a) for i, a in enumerate(n.args)})

    # ---- una forma de la tabla ----
    def forma(self, f, n):
        b = {}
        if f["id"] == "rep":
            if not (isinstance(n, ast.For) and isinstance(n.target, ast.Name) and not n.orelse and isinstance(n.iter, ast.Call) and ast.unparse(n.iter.func) == "range" and len(n.iter.args) == 1 and not n.iter.keywords): return None
            if sum(isinstance(x, ast.Name) and x.id == n.target.id and isinstance(x.ctx, ast.Load) for x in ast.walk(self.arbol)): return None
            b = {"A": n.iter.args[0], "S": n.body}
        elif not casa(f["t"], n, b): return None
        for h, v in b.items():
            t = f["a"][h]
            if isinstance(t, list):
                b[h] = v if isinstance(v, str) else ast.unparse(v)
                if b[h] not in t: return None
            elif t in "mdct" and t != "S":
                if not isinstance(v, ast.Name) or self.dev.get(v.id, "?") not in (t, "?") or v.id not in self.dev and v.id not in self.vars: return None
            elif t == "N":
                if not isinstance(v, ast.Name): return None
            elif t == "V":
                if not isinstance(v, ast.Name) or v.id in self.dev: return None
        F, I = dict(f["x"]), {}
        for h, v in f["x"].items():
            if f["a"][h] == "n": F.pop(h); I[h] = self.valor(ast.copy_location(ast.Constant(v), n))
        for h, v in b.items():
            t = f["a"][h]
            if isinstance(t, list): F[h] = v
            elif t in ("m", "d", "c", "t", "N"): F[h] = v.id
            elif t == "V": F[h] = self.var(v.id)
            elif t == "S": I[h] = v
            elif t == "b":
                # un número o un texto no cabe en un hueco de pregunta
                v = limpia(v); I[h] = {"block": self.nuevo("pye", v, fields={"X": self.una(v)}) if isinstance(v, ast.Constant) and not isinstance(v.value, bool) else self.expr(v)}
            else: I[h] = self.valor(v)
        for h, v in list(I.items()):
            if isinstance(v, list):
                q = self.cuerpo(v); I.pop(h)
                if q: I[h] = {"block": q}
        return self.nuevo(f["id"], n, fields={h: v for h, v in F.items() if h in f["a"]}, inputs=I)

    # ---- instrucciones ----
    def crudo(self, n):
        a, z = n.lineno, n.end_lineno
        if getattr(n, "decorator_list", None): a = n.decorator_list[0].lineno
        L = self.lin[a - 1:z]; q = len(L[0]) - len(L[0].lstrip())
        if ";" in L[0] and not isinstance(n, (ast.FunctionDef, ast.ClassDef)) and a == z: L = [ast.unparse(n)]; q = 0
        for i in range(a, z + 1): self.usados.add(i)
        return self.nuevo("pys", n, extraState={"n": len(L)}, fields={"X{}".format(i): l[q:] if not l[:q].strip() else l for i, l in enumerate(L)})
    def instr(self, n):
        """Los bloques de una instrucción."""
        for f in FORMAS:
            if f["k"] == "s":
                b = self.forma(f, n)
                if b: break
        else:
            v = limpia(n.value) if isinstance(n, ast.Expr) else None
            if v is not None and self.llamable(v): b = self.llama(v, "fs")
            else: b = self.crudo(n)
        c = self.al.get(n.lineno)
        if c and n.lineno not in self.usados: b["data"] = c
        self.usados.add(n.lineno); return b
    def cuerpo(self, L, col=None):
        out, i = [], 0; col = L[0].col_offset if col is None and L else col or 0
        while i < len(L):
            n = L[i]; ini = min([n.lineno] + [d.lineno for d in getattr(n, "decorator_list", [])]); out += self.coments(ini, 0)
            if isinstance(n, (ast.Global, ast.Pass)): i += 1; continue
            m = self.juntos(L, i)
            if m: out.append(m[0]); i = m[1]; continue
            P = isinstance(n, ast.Assign) and pares(n)
            out += self.varias(n, P) if P else [self.instr(n)]; i += 1
        if L: out += self.coments(self.sigue(L[-1].end_lineno), max(col, 1) if col else 0)
        return self.cadena(out)
    def varias(self, n, P):
        """a, b = 1, 2 en varios bloques; el comentario se queda en el primero."""
        o = [self.instr(ast.copy_location(ast.Assign([ast.Name(a.id, ast.Store())], v), n)) for a, v in P]; return o
    def sigue(self, ln):
        """Primera línea con código después de ln."""
        while ln < len(self.lin) and (not self.lin[ln].strip() or self.lin[ln].lstrip().startswith("#")): ln += 1
        return ln + 1
    def coments(self, hasta, col):
        o = []
        for c in list(self.com):
            if c[0] < hasta and c[1] >= col:
                self.com.remove(c)
                if c[0] not in self.usados and c[2]: o.append(self.nuevo("nota", None, fields={"X": c[2]}) | {"id": "L{}_c".format(c[0])})
        return o
    def cadena(self, L):
        for a, b in zip(L, L[1:]):
            while "next" in a: a = a["next"]["block"]
            a["next"] = {"block": b}
        return L[0] if L else None
    def juntos(self, L, i):
        """Tareas al mismo tiempo: un multitask, con las async def que use justo antes."""
        j = i; D = {}
        while j < len(L) and isinstance(L[j], ast.AsyncFunctionDef) and not L[j].args.args: D[L[j].name] = L[j]; j += 1
        n = L[j].value if j < len(L) and isinstance(L[j], ast.Expr) else None; n = limpia(n) if n else None
        if not (isinstance(n, ast.Call) and ast.unparse(n.func) == "multitask" and 2 <= len(n.args) <= 4): return None
        k = ast.unparse(n.keywords[0].value) if len(n.keywords) == 1 and n.keywords[0].arg == "race" else ""
        if n.keywords and k not in ("True", "False"): return None
        N = [ast.unparse(a)[:-2] for a in n.args]
        if any(N.count(d) != 1 for d in D) or any(isinstance(a, ast.Starred) for a in n.args): return None
        I = {}
        for q, (a, d) in enumerate(zip(n.args, N)):
            c = self.cuerpo(D[d].body) if d in D else self.instr(ast.copy_location(ast.Expr(a), a))
            if c: I["S{}".format(q)] = {"block": c}
        return self.nuevo("par", L[j], extraState={"n": len(N)}, fields={"W": "race" if k == "True" else "all"}, inputs=I), j + 1

    # ---- el programa completo ----
    def todo(self):
        A = self.arbol.body; pos = lambda n: ast.unparse(n)
        # lo que arma run_task(main()) se desarma
        task = None; varios = []
        fin = re.fullmatch(r"run_task\((main|program)\(\)\)", pos(A[-1])) if A else None
        if fin:
            f = [n for n in A if isinstance(n, ast.AsyncFunctionDef) and n.name == fin[1]]
            if len(f) == 1:
                task = f[0]; A = [n for n in A[:-1] if n is not task]
                # varios bloques de inicio: main1, main2... corren juntos
                q = re.fullmatch(r"await multitask\(((?:%s\d+\(\)(?:, )?)+)\)" % fin[1], pos(task.body[0])) if len(task.body) == 1 else None
                if q:
                    N = re.findall(r"\w+", q[1]); varios = [n for n in A if isinstance(n, ast.AsyncFunctionDef) and n.name in N and not n.args.args]
                    if len(varios) == len(N): A = [n for n in A if n not in varios]
                    else: varios = []
        for n in ast.walk(self.arbol):
            if isinstance(n, ast.ImportFrom) and any(a.name == "*" for a in n.names) and n.module in ("equipo", "team"): self.sueltas = True
        cons = {"Motor": "m", "ColorSensor": "c", "DriveBase": "d", "StopWatch": "t"}
        if self.sueltas:  # los motores y sensores vienen del archivo de funciones
            for a, c in re.findall(r"^(\w+)\s*=\s*(Motor|ColorSensor|DriveBase|StopWatch)\(", self.equipo, re.M): self.dev[a] = cons[c]
        for n in ast.walk(self.arbol):
            if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and isinstance(n.value, ast.Call) and isinstance(n.value.func, ast.Name) and n.value.func.id in cons: self.dev[n.targets[0].id] = cons[n.value.func.id]
        todas = [n for n in A if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
        def asigna(L): return set().union(set(), *(nombres(n, True) for n in L))
        def usa(L): return set().union(set(), *(nombres(n, False) | nombres(n, True) for n in L))
        resto = [n for n in A if n not in todas and not isinstance(n, (ast.Import, ast.ImportFrom, ast.ClassDef))]
        base = asigna(resto) | (asigna(task.body) if task else set()).union(*(asigna(v.body) for v in varios))
        for v in sorted(nombres(self.arbol, True)):
            if v not in self.dev and v != "hub": self.var(v)
        for n in todas:
            for a in n.args.args:
                if a.arg not in self.dev: self.var(a.arg)
        # una función se vuelve bloque si sus variables se portan igual: las que comparte con el programa deben ser global
        def buena(n):
            if isinstance(n, ast.AsyncFunctionDef) and not task: return False
            a = n.args; P = [x.arg for x in a.args]
            if n.decorator_list or a.vararg or a.kwarg or a.kwonlyargs or a.posonlyargs or n.returns or set(P) & (set(self.dev) | {"hub"}): return False
            if any(isinstance(x, (ast.FunctionDef, ast.ClassDef, ast.Yield, ast.Nonlocal)) for q in n.body for x in ast.walk(q)): return False
            g = {x for q in ast.walk(n) if isinstance(q, ast.Global) for x in q.names}; w = asigna(n.body) - set(P)
            otras = set()
            for m in todas:
                if m is not n: otras |= {v for v in usa(m.body) - asigna(m.body) if v not in [x.arg for x in m.args.args]}
            return (w & (base | otras)) <= g and not (set(P) & g)
        F = [n for n in todas if buena(n)] if not (task and len(todas) != len([1 for n in todas if buena(n)])) else todas
        self.fn = {n.name: [a.arg for a in n.args.args] for n in F}
        conf, tail, defs, fase = [], [], [], 0
        for n in A:
            ini = n.lineno
            if isinstance(n, ast.ImportFrom) and n.module in LIB and all(not a.asname and a.name in LIB[n.module] for a in n.names): self.usados.add(n.lineno); continue
            if n in F:
                # los comentarios de arriba se quedan en el programa
                c = self.coments(ini, 0); (tail if fase or tail else conf).extend(c)
                d = self.nuevo("def", n, extraState={"p": self.fn[n.name]}, fields={"N": n.name, "P": ast.unparse(n.args)})
                if n.lineno in self.al: d["data"] = self.al[n.lineno]
                q = self.cuerpo(n.body)
                if q: d["inputs"] = {"S": {"block": q}}
                defs.append(d); fase = 1; continue
            c = self.coments(ini, 0)
            P = isinstance(n, ast.Assign) and pares(n)
            b = self.cadena(self.varias(n, P)) if P else self.instr(n)
            arriba = isinstance(n, (ast.Import, ast.ImportFrom, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef))
            if b["type"] not in CONFIG and not arriba: fase = 1
            if fase and not isinstance(n, (ast.Import, ast.ImportFrom)): tail += c + [b]
            else: conf += c + [b]
        mas = [[c] if c else [] for c in (self.cuerpo(v.body) for v in varios)]
        if varios: tail += mas.pop(0)
        elif task: c = self.cuerpo(task.body); tail = tail + ([c] if c else [])
        tail += self.coments(10 ** 9, 0)
        # los últimos comentarios de la configuración presentan al programa: van con él
        while conf and conf[-1]["type"] == "nota": tail.insert(0, conf.pop())
        def tapa(t, L, x, y):
            b = self.nuevo(t); b.update(x=x, y=y)
            if L: b["next"] = {"block": self.cadena(L)}
            return b
        B = [tapa("ini", conf, 24, 24), tapa("empieza", tail, 24, 60)] + [tapa("empieza", q, 24, 60) for q in mas]
        for d in defs: d.update(x=560, y=24); B.append(d)
        return {"blocks": {"languageVersion": 0, "blocks": B}, "variables": [{"name": n, "id": i} for n, i in self.vars.items()]}


def pasa(code, equipo=""):
    try: return json.dumps({"j": Pasa(code.replace("\r\n", "\n").replace("\t", "    "), equipo).todo()})
    except SyntaxError as e: return json.dumps({"ln": e.lineno or 1, "s": e.msg})


class _Igual(ast.NodeTransformer):
    """Quita diferencias que no cambian lo que hace un programa, para comparar dos."""
    def visit_Await(self, n): return self.visit(n.value)
    def visit_BoolOp(self, n):
        self.generic_visit(n); V = []
        for v in n.values: V += v.values if isinstance(v, ast.BoolOp) and type(v.op) is type(n.op) else [v]
        n.values = V; return n
    def visit_UnaryOp(self, n):
        self.generic_visit(n)
        if isinstance(n.op, ast.USub) and isinstance(n.operand, ast.Constant) and type(n.operand.value) in (int, float): return ast.Constant(-n.operand.value)
        return n
    def visit_Constant(self, n): return ast.Constant(int(n.value)) if isinstance(n.value, float) and n.value == int(n.value) else n
    def visit_For(self, n):
        self.generic_visit(n)
        if isinstance(n.target, ast.Name) and not any(isinstance(x, ast.Name) and x.id == n.target.id for q in n.body for x in ast.walk(q)): n.target.id = "_"
        return n
    def visit_Assign(self, n):
        self.generic_visit(n); P = pares(n)
        return [ast.Assign([a], b, lineno=0) for a, b in P] if P else n
    def visit_Call(self, n):
        self.generic_visit(n); f = ast.unparse(n.func); A = [ast.unparse(a) for a in n.args]
        if f == "Motor" and len(A) == 1: n.args.append(ast.parse("Direction.CLOCKWISE").body[0].value)
        if f.endswith(".reset") and A == ["0", "0"]: n.args = []
        if f == "hub.speaker.beep" and not A and not n.keywords: n.args = [ast.Constant(500), ast.Constant(100)]
        O = {"settings": ["straight_speed", "straight_acceleration", "turn_rate", "turn_acceleration"], "DriveBase": ["", "", "wheel_diameter", "axle_track"]}.get(f.split(".")[-1])
        if O:
            for i in range(len(n.args) - 1, -1, -1):
                if O[i]: n.keywords.insert(0, ast.keyword(O[i], n.args.pop(i)))
        return n


def igual(a, b):
    """Compara dos programas sin contar comentarios, imports ni el lugar de las funciones. Devuelve la primera diferencia."""
    def lista(c):
        A = [n for n in _Igual().visit(ast.parse(c)).body if not (isinstance(n, ast.ImportFrom) and (n.module or "").split(".")[0] in ("pybricks", "umath", "urandom"))]
        for n in A:
            for q in ast.walk(n):
                if isinstance(q, ast.FunctionDef):
                    # de global solo cuenta lo que la función de verdad cambia
                    w = nombres(q, True); g = sorted({v for x in ast.walk(q) if isinstance(x, ast.Global) for v in x.names if v in w})
                    q.body = ([ast.Global(g)] if g else []) + [x for x in q.body if not isinstance(x, ast.Global)]
        f = [ast.unparse(n) for n in A if isinstance(n, ast.FunctionDef)]; return sorted(f) + [ast.unparse(n) for n in A if not isinstance(n, ast.FunctionDef)]
    x, y = lista(a), lista(b)
    for p, q in zip(x, y):
        if p != q: return "ANTES: " + p + "\nDESPUES: " + q
    return "" if len(x) == len(y) else "largo {} {}".format(len(x), len(y))
