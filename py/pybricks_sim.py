"""API de Pybricks sobre el simulador. Los nombres y signos siguen docs.pybricks.com."""
import re, sys, types, traceback, builtins
import js
from pyodide.ffi import to_js
S = None
_loop = False


def _t(es, en):
    return en if S and S.lang == "en" else es


class _Op:
    """Acción que se espera sola en código normal, o con await dentro de run_task()."""
    def __init__(self, done, result=None, cancel=None):
        self.done, self.result, self.cancel = done, result, cancel

    def __await__(self):
        try:
            while not self.done():
                yield
        except GeneratorExit:
            if self.cancel:
                self.cancel()
            raise
        return self.result() if self.result else None


def _go(key, wait=True, result=None, cancel=None):
    if not wait:
        return None
    if _loop:
        return _Op(lambda: S.isdone(key), result, cancel)
    S.until(key)
    return result() if result else None


def _val(fn):
    S.use(1)
    if _loop:
        return _Op(lambda: True, fn)
    return fn()


def _ya(fn):
    """Se hace al momento, con o sin await."""
    S.use(1); fn()
    return _Op(lambda: True) if _loop else None


def maybe_async(func):
    """Una función async propia que también se puede llamar sin await."""
    def f(*a, **k):
        c = func(*a, **k)
        return c if _loop else run_task(c)
    return f


def _en(cls, name, value):
    o = cls.__new__(cls)
    o.name, o.value = name, value
    setattr(cls, name, o)
    return o


class _Enum:
    def __repr__(self):
        return type(self).__name__ + "." + self.name


class Port(_Enum): pass
for _i, _n in enumerate("ABCDEF"): _en(Port, _n, 65 + _i)
class Stop(_Enum): pass
for _i, _n in enumerate(("COAST", "BRAKE", "HOLD", "NONE", "COAST_SMART")): _en(Stop, _n, _i)
class Direction(_Enum): pass
_en(Direction, "CLOCKWISE", 0); _en(Direction, "COUNTERCLOCKWISE", 1)
class Button(_Enum): pass
for _n, _i in dict(LEFT_MINUS=1, LEFT_PLUS=7, RIGHT_MINUS=3, RIGHT_PLUS=9, CENTER=5, LEFT=4, RIGHT=6, BLUETOOTH=9, UP=0, DOWN=0, A=0, B=0, X=0, Y=0, LB=0, RB=0, LJ=0, RJ=0, MENU=0, VIEW=0, GUIDE=0, UPLOAD=0, P1=0, P2=0, P3=0, P4=0).items(): _en(Button, _n, _i)
class Side(_Enum): pass
for _i, _n in enumerate(("TOP", "BOTTOM", "LEFT", "RIGHT", "FRONT", "BACK")): _en(Side, _n, _i)


class Matrix:
    def __init__(self, rows):
        self._r = tuple(tuple(r) for r in rows)
        if len({len(r) for r in self._r}) != 1: raise ValueError(_t("Todos los renglones deben tener el mismo largo", "All rows must have the same length"))
        self.shape = (len(self._r), len(self._r[0]))
    @property
    def T(self): return Matrix(zip(*self._r))
    def _f(self, g): return Matrix([[g(v) for v in r] for r in self._r])
    def _g(self, o, g):
        if not isinstance(o, Matrix) or o.shape != self.shape: raise ValueError(_t("Las matrices deben ser del mismo tamaño", "The matrices must have the same size"))
        return Matrix([[g(a, b) for a, b in zip(p, q)] for p, q in zip(self._r, o._r)])
    def __add__(self, o): return self._g(o, lambda a, b: a + b)
    def __sub__(self, o): return self._g(o, lambda a, b: a - b)
    def __neg__(self): return self._f(lambda v: -v)
    def __mul__(self, o):
        if not isinstance(o, Matrix): return self._f(lambda v: v * o)
        if self.shape[1] != o.shape[0]: raise ValueError(_t("Las columnas de la primera matriz deben ser tantas como los renglones de la segunda", "The columns of the first matrix must match the rows of the second"))
        q = [[sum(a * b for a, b in zip(r, c)) for c in zip(*o._r)] for r in self._r]
        return q[0][0] if len(q) == len(q[0]) == 1 else Matrix(q)
    def __rmul__(self, o): return self * o
    def __truediv__(self, o): return self._f(lambda v: v / o)
    def __iter__(self): return (v for r in self._r for v in r)
    def __getitem__(self, k): return self._r[k[0]][k[1]] if isinstance(k, tuple) else list(self)[k]
    def __repr__(self): return "Matrix([\n" + "".join("    [" + ", ".join("{:.4f}".format(v) for v in r) + "],\n" for r in self._r) + "])"
def vector(x, y, *z): return Matrix([[x], [y]] + [[v] for v in z[:1]])
def cross(a, b): return vector(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
class Axis:
    X, Y, Z = vector(1, 0, 0), vector(0, 1, 0), vector(0, 0, 1)


class _Paleta(type):
    """Color["RED"], Color["MIO"] = ... y for c in Color."""
    def __getitem__(cls, n):
        if isinstance(vars(cls).get(n), cls): return vars(cls)[n]
        raise KeyError(n)
    def __setitem__(cls, n, c): setattr(cls, n, c)
    def __iter__(cls): return iter([c for c in vars(cls).values() if isinstance(c, cls)])
class Color(metaclass=_Paleta):
    def __init__(self, h, s=100, v=100):
        self.__dict__.update(h=h, s=s, v=v)
    def __setattr__(self, n, v): raise AttributeError(_t("Un color no se puede modificar; crea otro con Color(h, s, v)", "A color cannot be changed; make another with Color(h, s, v)"))
    def __mul__(self, k): return Color(self.h, self.s, max(0, min(100, round(self.v * k))))
    __rmul__ = __mul__
    def __truediv__(self, k): return self * (1 / k)
    def __rshift__(self, k): return Color((self.h + k) % 360, self.s, self.v)
    def __lshift__(self, k): return self >> -k
    def __eq__(self, o):
        return isinstance(o, Color) and (self.h, self.s, self.v) == (o.h, o.s, o.v)
    def __hash__(self):
        return hash((self.h, self.s, self.v))
    def __repr__(self):
        for n, c in vars(Color).items():
            if isinstance(c, Color) and c == self:
                return "Color." + n
        return "Color(h={}, s={}, v={})".format(self.h, self.s, self.v)
for _n, _c in dict(RED=(0,), ORANGE=(30,), YELLOW=(60,), GREEN=(120,), CYAN=(180,), BLUE=(240,), VIOLET=(270,), MAGENTA=(300,),
                   WHITE=(0, 0, 100), GRAY=(0, 0, 50), BLACK=(0, 0, 10), NONE=(0, 0, 0)).items():
    setattr(Color, _n, Color(*_c))
_COLORES = {n: c for n, c in vars(Color).items() if isinstance(c, Color)}


def _need(port, allowed, what):
    if not isinstance(port, Port):
        raise TypeError(_t("Usa un puerto, por ejemplo Port.A", "Use a port, for example Port.A"))
    real = int(S.pieza(port.name))
    if not real or S.clase(real) != allowed:
        raise OSError("[Errno 19] ENODEV: " + _t("no hay {} en el puerto {} de este robot", "there is no {} on port {} of this robot").format(_t(*what), port.name))
    if port.name in _used and _used[port.name] != what[1]:
        S.warn("El puerto {} se usa para dos cosas distintas. Revisa los puertos.".format(port.name), "Port {} is used for two different things. Check the ports.".format(port.name))
    if what[1] == "motor" and port.name in _used:
        S.warn("Hay dos motores en el puerto {}. Cada motor necesita su propio puerto.".format(port.name), "Two motors use port {}. Each motor needs its own port.".format(port.name))
    _used[port.name] = what[1]
    return real


_used = {}


class _Control:
    """Ajustes del PID. Mismas unidades que Pybricks: grados o mm, y torque en µNm (pid) y mNm (límites)."""
    def __init__(self, key, k=lambda: 1): self._id, self._f = key, k
    def _s(self):
        c = S.ctl(self._id)
        return c, self._f()
    def _set(self, names, values, scale):
        c, _ = self._s()
        if all(v is None for v in values): return tuple(round(getattr(c, n) * f) for n, f in zip(names, scale))
        for n, v, f in zip(names, values, scale):
            if v is not None:
                if v < 0: raise ValueError(_t("Ese ajuste no puede ser negativo", "That setting cannot be negative"))
                setattr(c, n, v / f)
    def limits(self, speed=None, acceleration=None, torque=None):
        c, k = self._s()
        if isinstance(acceleration, (tuple, list)): c.dec = acceleration[1] / (1 / k); a = acceleration[0]; c.acc = a * k; acceleration = None; speed = speed if speed is not None else c.max / k
        r = self._set(("max", "acc", "act"), (speed, acceleration, torque), (1 / k, 1 / k, 1000))
        if acceleration is not None: c.dec = c.acc
        return r
    def pid(self, kp=None, ki=None, kd=None, integral_deadzone=None, integral_rate=None):
        k = self._s()[1]
        return self._set(("kp", "ki", "kd", "dead", "rate"), (kp, ki, kd, integral_deadzone, integral_rate), (1e6, 1e6, 1e6, 1 / k, 1 / k))
    @property
    def scale(self): return self._s()[1]
    def target_tolerances(self, speed=None, position=None):
        k = self._s()[1]; return self._set(("tolv", "tolp"), (speed, position), (1 / k, 1 / k))
    def stall_tolerances(self, speed=None, time=None):
        k = self._s()[1]; return self._set(("stallv", "stallt"), (speed, time), (1 / k, 1000))


class _Modelo:
    """Lo que Pybricks estima del motor, sin esperar al sensor."""
    def __init__(self, m): self._m = m
    def state(self):
        S.use(); m = self._m; a, w, i, q = S.modelo(m._p).to_py(); return (round(a / m._k - m._z, 3), round(w / m._k, 3), round(i * m._s, 1), bool(q))
    def settings(self, values=None):
        if values is None: return tuple(int(v) for v in S.ficha(self._m._p).to_py())


class Motor:
    def __init__(self, port, positive_direction=Direction.CLOCKWISE, gears=None, reset_angle=True, profile=None):
        self._p = _need(port, "m", ("motor", "motor"))
        self._s = -1 if positive_direction is Direction.COUNTERCLOCKWISE else 1
        self._g = 1
        if gears:
            for t in (gears if isinstance(gears[0], (list, tuple)) else [gears]):
                self._g *= t[-1] / t[0]
        self._k = self._s * self._g
        S.factor(self._p, self._k)
        self._z = 0
        self.control = _Control(self._p, lambda: self._g); self.model = _Modelo(self); self._port = port

    def _raw(self): return S.angle(self._p) / self._k
    def angle(self): S.use(); return round(self._raw() - self._z)
    def speed(self, window=100): S.use(); return round(S.media(self._p, max(5, window)) / self._k)
    def load(self): S.use(); return round(S.load(self._p) * self._k)
    def stalled(self): S.use(); return bool(S.stalled(self._p))
    def done(self): S.use(); return bool(S.isdone(self._p))
    def reset_angle(self, angle=None):  # sin número toma el ángulo absoluto del motor, de -180 a 179
        self._z = self._raw() - (((S.angle(self._p) + 180) % 360 - 180) / self._k if angle is None else angle)
    def run(self, speed): S.use(); S.motor(self._p, "run", speed * self._k)
    def dc(self, duty): S.use(); S.motor(self._p, "dc", max(-100, min(100, duty)) * .09 * self._s)
    def settings(self, max_voltage=None):
        if max_voltage is None: return (round(S.tope(self._p) * 1000),)
        S.tope(self._p, max(0, min(9000, max_voltage)) / 1000)
    def close(self): self.stop(); _used.pop(self._port.name, None)
    def stop(self): S.motor(self._p, "halt", "coast")
    def brake(self): S.motor(self._p, "halt", "brake")
    def hold(self): S.motor(self._p, "halt", "hold")
    def _end(self, then): S.motor(self._p, "halt", {0: "coast", 1: "brake", 4: "coast"}.get(then.value, "hold"))
    def _move(self, speed, delta, then, wait):
        S.motor(self._p, "move", speed * self._k, delta * self._k, then.value)
        return _go(self._p, wait, None, self.hold)
    def run_angle(self, speed, rotation_angle, then=Stop.HOLD, wait=True):
        return self._move(speed, rotation_angle * (1 if speed >= 0 else -1), then, wait)
    def run_target(self, speed, target_angle, then=Stop.HOLD, wait=True):
        S.motor(self._p, "to", speed * abs(self._k), (target_angle + self._z) * self._k, then.value)
        return _go(self._p, wait, None, self.hold)
    def track_target(self, target_angle): S.use(5); self.run_target(1000, target_angle, Stop.HOLD, False)
    def run_time(self, speed, time, then=Stop.HOLD, wait=True):
        S.use(); S.motor(self._p, "time", speed * self._k, max(time, 0) / 1000, then.value)
        return _go(self._p, wait, None, self.hold)
    def run_until_stalled(self, speed, then=Stop.COAST, duty_limit=None):
        S.use(); S.motor(self._p, "run", speed * self._k, (duty_limit or 0) / 100)
        def fin():
            a = round(self._raw() - self._z); S.vacia(self._p); self._end(then); return a
        if _loop: return _Op(lambda: S.stalled(self._p), fin, self.hold)
        S.untilstall(self._p); return fin()


class _Lights:
    def on(self, *a): return _ya(lambda: None)
    def off(self): return _ya(lambda: None)


class ColorSensor:
    _default = (Color.RED, Color.YELLOW, Color.GREEN, Color.BLUE, Color.WHITE, Color.NONE)
    def __init__(self, port):
        self._p = _need(port, "s", ("sensor de color", "color sensor")); self._c = self._default; self.lights = _Lights()
    def _hsv(self):
        return list((S.side() if self._p == 69 else S.down()).to_py())
    def detectable_colors(self, colors=None):
        if colors is None: return self._c
        self._c = tuple(colors)
    def _color(self):
        import math
        h, s, v = self._hsv()[:3]
        cone = lambda h, s, v: (v / 100 * s / 100 * math.cos(math.radians(h)), v / 100 * s / 100 * math.sin(math.radians(h)), v / 100 * .8)
        p = cone(h, s, v)
        q = lambda c: sum((a - b) ** 2 for a, b in zip(p, cone(c.h, c.s, c.v)))
        # el tono manda en colores saturados
        if s > 45 and v > 15:
            hue = [c for c in self._c if c.s > 45]
            if hue: return min(hue, key=lambda c: abs((c.h - h + 180) % 360 - 180))
        gray = [c for c in self._c if c.s <= 45]
        return min(gray or self._c, key=q)
    def _seen(self):
        c = self._color()
        if c == Color.NONE and self._p == 69 and Color.BLACK not in self._c and S.black():
            S.warn("Frente al sensor hay algo negro, un color que no detecta de forma predeterminada. Agrégalo con detectable_colors().",
                   "There is something black in front of the sensor, but it does not look for black by default. Add it with detectable_colors().")
        return c
    def color(self, surface=True): return _val(self._seen)
    def hsv(self, surface=True): return _val(lambda: Color(*[round(x) for x in self._hsv()[:3]]))
    def reflection(self): return _val(lambda: round(self._hsv()[2] * (1 - self._hsv()[1] / 250)))
    def ambient(self): return _val(lambda: 10)


def _missing(name):
    class M:
        def __init__(self, *a, **k):
            raise OSError("[Errno 19] ENODEV: " + _t("este robot no trae ", "this robot has no ") + name)
    M.__name__ = name
    return M


class DriveBase:
    def __init__(self, left_motor, right_motor, wheel_diameter, axle_track):
        ports = {getattr(left_motor, "_p", 0), getattr(right_motor, "_p", 0)}
        if ports != {65, 66}:
            raise ValueError(_t("Las llantas de este robot están en los puertos {} y {}; DriveBase necesita esos dos motores", "The wheels of this robot are on ports {} and {}; DriveBase needs those two motors").format(S.letra(65), S.letra(66)))
        if not (wheel_diameter > 0 and axle_track > 0):
            raise ValueError(_t("wheel_diameter y axle_track deben ser mayores que 0", "wheel_diameter and axle_track must be greater than 0"))
        want = {65: -1, 66: 1}
        if left_motor._p == 66:
            S.warn("El motor derecho está definido como izquierdo. El robot girará en sentido contrario.", "The right motor is set as the left one. The robot will turn the other way.")
        elif any(m._s != want[m._p] for m in (left_motor, right_motor)):
            S.warn("Un motor gira en sentido contrario. En este robot, el del puerto {} necesita Direction.COUNTERCLOCKWISE y el del {} no.".format(S.letra(65), S.letra(66)), "A motor turns the wrong way. On this robot port {} needs Direction.COUNTERCLOCKWISE and port {} does not.".format(S.letra(65), S.letra(66)))
        S.setdb(left_motor._p, right_motor._p, left_motor._s, right_motor._s, wheel_diameter, axle_track)
        self._d = S.db; self._r = axle_track
        self.distance_control = _Control("d", lambda: S.db.mm); self.heading_control = _Control("h", lambda: S.db.dg)
    def _move(self, d, a, then, wait=True):
        self._d.move(d, a, then.value)
        return _go(0, wait, None, self.hold)
    def straight(self, distance, then=Stop.HOLD, wait=True): return self._move(distance, 0, then, wait)
    def turn(self, angle, then=Stop.HOLD, wait=True, absolute=False):
        return self._move(0, angle - self._d.angle() if absolute else angle, then, wait)
    def arc(self, radius, angle=None, distance=None, then=Stop.HOLD, wait=True):
        import math
        if (angle is None) == (distance is None): raise ValueError(_t("Da angle o distance, solo uno", "Give angle or distance, only one"))
        if radius == 0: raise ValueError(_t("El radio no puede ser 0; usa turn()", "The radius cannot be 0; use turn()"))
        s = distance if distance is not None else math.radians(angle) * abs(radius)
        return self._move(s, math.degrees(s / radius), then, wait)
    def curve(self, radius, angle, then=Stop.HOLD, wait=True):
        import math
        return self._move(math.radians(abs(angle)) * radius, -angle if radius < 0 else angle, then, wait)  # igual que pbio_drivebase_drive_curve
    @maybe_async
    async def move_by(self, dx, dy, then=Stop.HOLD):
        import math
        if not dx and not dy: return
        await self.turn((-math.degrees(math.atan2(dy, dx)) - self._d.angle() + 180) % 360 - 180)
        await self.straight(math.hypot(dx, dy), then)
    def drive(self, speed, turn_rate): S.use(); self._d.drive(speed, turn_rate)
    def stop(self): self._d.halt("coast")
    def brake(self): self._d.halt("brake")
    def hold(self): self._d.halt("hold")
    def settings(self, straight_speed=None, straight_acceleration=None, turn_rate=None, turn_acceleration=None):
        d, c, h = self._d, self._d.cd.s, self._d.ch.s
        if straight_speed is straight_acceleration is turn_rate is turn_acceleration is None:
            return tuple(round(x) for x in (d.sp[0], c.acc / d.mm, d.sp[1], h.acc / d.dg))
        def acc(q, x, k):
            a, b = x if isinstance(x, (tuple, list)) else (x, x)
            if a <= 0 or b <= 0: raise ValueError(_t("La aceleración debe ser mayor que 0", "The acceleration must be greater than 0"))
            q.acc, q.dec = a * k, b * k
        if straight_speed is not None: d.sp[0] = min(abs(straight_speed), c.max / d.mm)
        if turn_rate is not None: d.sp[1] = min(abs(turn_rate), h.max / d.dg)
        if straight_acceleration is not None: acc(c, straight_acceleration, d.mm)
        if turn_acceleration is not None: acc(h, turn_acceleration, d.dg)
    def distance(self): S.use(); return round(self._d.distance())
    def angle(self): S.use(); return round(self._d.angle(), 4)
    def state(self): S.use(); v = self._d.speeds(); return (round(self._d.distance()), round(v[0]), round(self._d.angle()), round(v[1]))
    def reset(self, distance=0, angle=0): self.stop(); self._d.reset(distance, angle)
    def done(self): S.use(); return bool(S.isdone(0))
    def stalled(self): S.use(); return bool(self._d.stalled)
    def use_gyro(self, use_gyro): self.stop(); self._d.gyro(bool(use_gyro))


def _revisa(cls, nombres):
    """Un texto donde va un número da un error claro, como en el hub, en vez de fallar más adelante."""
    for nombre in nombres.split():
        def pon(f, nombre=nombre):
            campos = f.__code__.co_varnames[1:f.__code__.co_argcount]
            def g(self, *a, **k):
                for n, v in [*zip(campos, a), *k.items()]:
                    if n == "then":
                        if not isinstance(v, Stop): raise TypeError(_t("En {}(), then debe ser un valor como Stop.HOLD", "In {}(), then must be a value such as Stop.HOLD").format(nombre))
                    elif isinstance(v, str): raise TypeError(_t("{}() necesita un número, sin comillas", "{}() needs a number, without quotes").format(nombre))
                return f(self, *a, **k)
            return g
        setattr(cls, nombre, pon(getattr(cls, nombre)))
_revisa(Motor, "run dc run_angle run_target track_target run_time run_until_stalled reset_angle")
_revisa(DriveBase, "straight turn arc curve drive settings reset")


class _IMU:
    def __init__(self): self._z = 0; self._a = [2, 2500, 360, (0, 0, 0), (360, 360, 360), (9806.65, -9806.65) * 3]
    def heading(self): S.use(); return S.heading() - self._z
    def reset_heading(self, angle):
        if S.db and S.db.gy: raise OSError(_t("El DriveBase está usando el giroscopio; usa DriveBase.reset()", "The DriveBase is using the gyro; use DriveBase.reset()"))
        self._z = S.heading() - angle
    def ready(self): return True
    def stationary(self): S.use(); return abs(S.rate()) < 2 and abs(S.speed(65)) < 5 and abs(S.speed(66)) < 5
    def _eje(self, v, axis): v = vector(*v); return v if axis is None else sum(a * b for a, b in zip(axis, v))
    def angular_velocity(self, axis=None, calibrated=True): S.use(); return self._eje(S.giro().to_py(), axis)
    def acceleration(self, axis=None, calibrated=True): S.use(); return self._eje(S.acelera().to_py(), axis)
    def rotation(self, axis, calibrated=True): S.use(); p, r = S.tilt().to_py(); return self._eje((r, p, -(S.heading() if calibrated else S.gyro)), axis)
    def tilt(self, calibrated=True): S.use(); return tuple(round(x) for x in S.tilt().to_py())
    def orientation(self):
        from math import radians, sin, cos
        S.use(); p, r = S.tilt().to_py(); (a, b, c), (d, e, f) = [[g(radians(x)) for x in (-self.heading(), p, r)] for g in (sin, cos)]
        return Matrix([[d, -a, 0], [a, d, 0], [0, 0, 1]]) * Matrix([[e, 0, b], [0, 1, 0], [-b, 0, e]]) * Matrix([[1, 0, 0], [0, f, -c], [0, c, f]])
    def settings(self, angular_velocity_threshold=None, acceleration_threshold=None, heading_correction=None, angular_velocity_bias=None, angular_velocity_scale=None, acceleration_correction=None):
        new = (angular_velocity_threshold, acceleration_threshold, heading_correction, angular_velocity_bias, angular_velocity_scale, acceleration_correction)
        if all(v is None for v in new): return (self._a[0], self._a[1], S.corr, *self._a[3:])
        self._a = [a if b is None else b for a, b in zip(self._a, new)]
        if heading_correction is not None:
            if not 345 <= heading_correction <= 375: raise ValueError(_t("heading_correction es lo que marca una vuelta completa: debe andar entre 345 y 375", "heading_correction is what one full turn measures: it must be between 345 and 375"))
            h = S.heading(); S.corr = heading_correction; S.gyro = h * heading_correction / 360
    def up(self, calibrated=True):
        v = list(self.acceleration()); i = max(range(3), key=lambda i: abs(v[i]))
        return ((Side.FRONT, Side.BACK), (Side.LEFT, Side.RIGHT), (Side.TOP, Side.BOTTOM))[i][v[i] < 0]
class _Speaker:
    _v = 100
    def volume(self, volume=None):
        if volume is None: return self._v
        self._v = max(0, min(100, volume))
    def beep(self, frequency=500, duration=100): S.emit("beep", "{},{},{},{}".format(S.t, frequency, duration if duration >= 0 else 1000, self._v)); return wait(max(duration, 0))
    def play_notes(self, notes, tempo=120):
        # "C4/4", "F#3/8.", "R/4", "E4/4_": nota, octava, duración, punto y ligada
        import re
        at = 0
        for n in notes:
            m = re.fullmatch(r"([A-GR])([#b]?)(\d?)/(\d+)(\.?)(_?)", n)
            if not m: raise ValueError(_t("No entiendo la nota " + repr(n) + ". Escríbela así: \"C4/4\"", "I do not understand the note " + repr(n) + ". Write it like this: \"C4/4\""))
            ms = 240000 / tempo / int(m[4]) * (1.5 if m[5] else 1)
            if m[1] != "R":
                k = "C D EF G A B".index(m[1]) + {"#": 1, "b": -1, "": 0}[m[2]] + 12 * int(m[3] or 4) - 57
                S.emit("beep", "{},{},{},{}".format(S.t + at / 1000, 440 * 2 ** (k / 12), ms * (1 if m[6] else .875), self._v))
            at += ms
        return wait(at)


_G = """0 .##. #..# #..# #..# .##.|1 .#.. ##.. .#.. .#.. ###.|2 ###. ...# .##. #... ####|3 ###. ...# .##. ...# ###.|4 #..# #..# #### ...# ...#|5 #### #... ###. ...# ###.|6 .##. #... ###. #..# .##.|7 #### ...# ..#. .#.. .#..|8 .##. #..# .##. #..# .##.|9 .##. #..# .### ...# .##.|A .##. #..# #### #..# #..#|B ###. #..# ###. #..# ###.|C .### #... #... #... .###|D ###. #..# #..# #..# ###.|E #### #... ###. #... ####|F #### #... ###. #... #...|G .### #... #.## #..# .###|H #..# #..# #### #..# #..#|I ###. .#.. .#.. .#.. ###.|J ..## ...# ...# #..# .##.|K #..# #.#. ##.. #.#. #..#|L #... #... #... #... ####|M #...# ##.## #.#.# #...# #...#|N #..# ##.# #.## #..# #..#|O .##. #..# #..# #..# .##.|P ###. #..# ###. #... #...|Q .##. #..# #..# #.## .###|R ###. #..# ###. #.#. #..#|S .### #... .##. ...# ###.|T ##### ..#.. ..#.. ..#.. ..#..|U #..# #..# #..# #..# .##.|V #...# #...# .#.#. .#.#. ..#..|W #...# #...# #.#.# ##.## #...#|X #..# .##. .##. .##. #..#|Y #...# .#.#. ..#.. ..#.. ..#..|Z #### ..#. .#.. #... ####|! ..#.. ..#.. ..#.. ..... ..#..|? .##. ...# ..#. .... ..#.|- .... .... #### .... ....|+ ..#.. ..#.. ##### ..#.. ..#..|. .... .... .... .... .#..|> .#... ..#.. ...#. ..#.. .#...|< ...#. ..#.. .#... ..#.. ...#.|= ..... ##### ..... ##### .....|* ..#.. #.#.# .###. #.#.# ..#..|/ ....# ...#. ..#.. .#... #....|\\ #.... .#... ..#.. ...#. ....#|( ..#.. .#... .#... .#... ..#..|) ..#.. ...#. ...#. ...#. ..#..|[ .##.. .#... .#... .#... .##..|] ..##. ...#. ...#. ...#. ..##.|{ ..##. ..#.. .##.. ..#.. ..##.|} .##.. ..#.. ..##. ..#.. .##..|: ..... ..#.. ..... ..#.. .....|; ..... ..#.. ..... ..#.. .#...|, ..... ..... ..... ..#.. .#...|' ..#.. ..#.. ..... ..... .....|" .#.#. .#.#. ..... ..... .....|# .#.#. ##### .#.#. ##### .#.#.|$ .#### #.#.. .###. ..#.# ####.|% ##..# ##.#. ..#.. .#.## #..##|& .##.. #..#. .##.. #..#. .##.#|@ .###. #...# #.### #.#.. .##..|^ ..#.. .#.#. ..... ..... .....|_ ..... ..... ..... ..... #####|` .#... ..#.. ..... ..... .....|~ ..... .#... #.#.# ...#. ....."""
_FONT = {g[0]: [r.ljust(5, ".") for r in g[2:].split()] for g in _G.split("|")}
_FONT["|"] = ["..#.."] * 5
def _img(rows): return Matrix([[100 if c == "#" else 0 for c in r] for r in rows])
class _Lista(type):
    def __iter__(cls): return iter([v for v in vars(cls).values() if isinstance(v, Matrix)])
class Icon(metaclass=_Lista): pass
for _n, _r in dict(UP="..#.. .###. ##### .###. .###.", DOWN=".###. .###. ##### .###. ..#..", LEFT="..#.. .#### ##### .#### ..#..", RIGHT="..#.. ####. ##### ####. ..#..", ARROW_RIGHT_UP="..### ...## ..#.# .#... #....", ARROW_RIGHT_DOWN="#.... .#... ..#.# ...## ..###", ARROW_LEFT_UP="###.. ##... #.#.. ...#. ....#", ARROW_LEFT_DOWN="....# ...#. #.#.. ##... ###..", ARROW_UP="..#.. .###. #.#.# ..#.. ..#..", ARROW_DOWN="..#.. ..#.. #.#.# .###. ..#..", ARROW_LEFT="..#.. .#... ##### .#... ..#..", ARROW_RIGHT="..#.. ...#. ##### ...#. ..#..", HAPPY="##.## ##.## ..... #...# .###.", SAD="##.## ##.## ..... .###. #...#", EYE_LEFT="..... ..... ##... ##... .....", EYE_RIGHT="..... ..... ...## ...## .....", EYE_LEFT_BLINK="..... ..... ..... ##... .....", EYE_RIGHT_BLINK="..... ..... ..... ...## .....", EYE_RIGHT_BROW="..... ...## ..... ..... .....", EYE_LEFT_BROW="..... ##... ..... ..... .....", EYE_LEFT_BROW_UP="##... ..... ..... ..... .....", EYE_RIGHT_BROW_UP="...## ..... ..... ..... .....", HEART=".#.#. ##### ##### .###. ..#..", PAUSE="..... .#.#. .#.#. .#.#. .....", EMPTY="..... ..... ..... ..... .....", FULL="##### ##### ##### ##### #####", SQUARE="..... .###. .###. .###. .....", TRIANGLE_RIGHT=".#... .##.. .###. .##.. .#...", TRIANGLE_LEFT="...#. ..##. .###. ..##. ...#.", TRIANGLE_UP="..... ..#.. .###. ##### .....", TRIANGLE_DOWN="..... ##### .###. ..#.. .....", CIRCLE=".###. ##### ##### ##### .###.", CLOCKWISE="####. #..#. #..#. #.### ...#.", COUNTERCLOCKWISE=".#### .#..# .#..# ###.# .#...", TRUE="....# ...#. #.#.. .#... .....", FALSE="#...# .#.#. ..#.. .#.#. #...#").items():
    setattr(Icon, _n, _img(_r.split()))


def _filas(m): return [[m[i, j] for j in range(m.shape[1])] for i in range(m.shape[0])] if isinstance(m, Matrix) else [list(r) for r in m]
def _luces(rows): return " ".join(str(int(v)) for r in rows for v in r)
class _Display:
    """Pantalla de 5x5 luces."""
    def __init__(self): self._r = [[0] * 5 for _ in range(5)]; self._up = Side.TOP
    def _pos(self, r, c): return {"RIGHT": (c, 4 - r), "LEFT": (4 - c, r), "BOTTOM": (4 - r, 4 - c)}.get(self._up.name, (r, c))
    def _gira(self, rows):
        out = [[0] * 5 for _ in range(5)]
        for i, f in enumerate(_filas(rows)[:5]):
            for j, v in enumerate(f[:5]): a, b = self._pos(i, j); out[a][b] = max(0, min(100, v))
        return out
    def _manda(self, at=0): S.emit("hub", "{},{}".format(S.t + at, _luces(self._r)))
    def _set(self, rows, at=0): self._r = self._gira(rows); self._manda(at)
    def off(self): return _ya(lambda: self._set([[0] * 5] * 5))
    def icon(self, icon): return _ya(lambda: self._set(icon))
    def pixel(self, row, column, brightness=100):
        def f(): a, b = self._pos(row, column); self._r[a][b] = max(0, min(100, brightness)); self._manda()
        return _ya(f)
    def char(self, char): return _ya(lambda: self._set(_img(_FONT.get(str(char).upper(), ["....."] * 5))))
    def number(self, number):
        n = int(number)
        if abs(n) > 99: return self.char(">" if n > 0 else "<")
        d = [_FONT[c] for c in str(abs(n))]
        m = _filas(_img(d[0]) if len(d) == 1 else _img([(a[:2] if a[:2] != ".." else a[2:4]) + "." + (b[:2] if b[:2] != ".." else b[2:4]) for a, b in zip(*d)]))
        if n < 0: m[2][2] = max(m[2][2], 50)
        return _ya(lambda: self._set(m))
    def text(self, text, on=500, off=50):
        k = 0
        for c in str(text):
            self._set(_img(_FONT.get(c.upper(), ["....."] * 5)), k / 1000); k += on; self._set([[0] * 5] * 5, k / 1000); k += off
        return wait(k)
    def orientation(self, up): return _ya(lambda: setattr(self, "_up", up))
    def animate(self, matrices, interval):
        q = [self._gira(m) for m in matrices]
        return _ya(lambda: S.emit("hub", "{},{}@{}".format(S.t, "|".join(map(_luces, q)), interval)))
class _Light:
    def _c(self, c): return "" if c is None or c.v == 0 else "hsl({} {}% {}%)".format(c.h, c.s, round((50 if c.s else 100) * c.v / 100))
    def _pon(self, q, t=0): return _ya(lambda: S.emit("light", "{},{}@{}".format(S.t, "|".join(map(self._c, q)), t)))
    def on(self, color): return self._pon([color])
    def off(self): return self._pon([None])
    def blink(self, color, durations): return self._pon([color if i % 2 == 0 else None for i in range(len(durations))], ",".join(map(str, durations)))
    def animate(self, colors, interval): return self._pon(list(colors), interval)
class _Buttons:
    """No hay quien apriete el botón a media corrida: si el programa lo espera parado, el simulador lo aprieta por él."""
    def __init__(self): self._a = self._b = -9e9
    def pressed(self):
        S.use(); n = S.now()
        if n - self._b > 300 or not S.idle(): self._a = n
        self._b = n; k = n - self._a - 500
        if k < 0 or k % 1000 > 200: return set()
        S.warn("Tu programa espera un botón. El simulador lo presiona por ti.", "Your program waits for a button. Here the simulator presses it for you.")
        return {(Button.CENTER, Button.RIGHT, Button.LEFT, Button.BLUETOOTH)[int(k // 1000) % 4]}
def hub_menu(*symbols):
    if len(symbols) < 2: raise ValueError(_t("hub_menu necesita al menos dos opciones", "hub_menu needs at least two options"))
    S.emit("menu", "\n".join(str(s) for s in symbols)); i = S.menu if S.menu < len(symbols) else 0
    S.warn("Tu programa abrió un menú y el simulador eligió “{}”. Puedes cambiarlo en “Menú del hub”.".format(symbols[i]), "Your program opened a menu and the simulator chose “{}”. You can change it in “Hub menu”.".format(symbols[i]))
    _Display().char(str(symbols[i])[0]); S.run(300); return symbols[i]
class _Battery:
    def voltage(self): S.use(); return round((S.volt or 8) * 1000)
    def current(self): return 200
class _Charger:
    def connected(self): return False
    def current(self): return 0
    def status(self): return 0
_guardado = bytearray(512)
class _System:
    def info(self): return {"name": "PistaLibre", "reset_reason": 0, "host_connected_ble": True, "host_connected_usb": False, "program_start_type": 3, "program_id": 0}
    def storage(self, offset, read=None, write=None):
        n = len(write) if write is not None else read or 0
        if offset < 0 or offset + n > len(_guardado): raise ValueError(_t("El hub guarda hasta 512 bytes", "The hub stores up to 512 bytes"))
        if write is None: return bytes(_guardado[offset:offset + n])
        _guardado[offset:offset + n] = write
    def reset_storage(self): _guardado[:] = bytes(512)
    def set_stop_button(self, button): pass
    def shutdown(self): raise SystemExit
class BLERadio:
    """No hay otro hub cerca: lo que se manda nadie lo oye y no llega nada."""
    def __init__(self, broadcast_channel=None, observe_channels=()): self._o = tuple(observe_channels); self._b = broadcast_channel
    def broadcast(self, data):
        if self._b is None: raise RuntimeError(_t("Falta elegir broadcast_channel", "broadcast_channel is not set"))
        return _val(lambda: None)
    def _oye(self, c):
        if c not in self._o: raise ValueError(_t("Ese canal no está en observe_channels", "That channel is not in observe_channels"))
        S.use(); S.warn("El simulador no tiene otro hub cerca, así que no llega ningún mensaje.", "There is no other hub near the simulator, so no message arrives.")
    def observe(self, channel): self._oye(channel)
    def signal_strength(self, channel): self._oye(channel); return -128
    def version(self): return "PistaLibre"
class PrimeHub:
    def __init__(self, top_side=Axis.Z, front_side=Axis.X, broadcast_channel=None, observe_channels=()):
        self.imu, self.speaker, self.light, self.display = _IMU(), _Speaker(), _Light(), _Display()
        self.buttons, self.battery, self.system, self.charger = _Buttons(), _Battery(), _System(), _Charger(); self.ble = BLERadio(broadcast_channel, observe_channels)


def wait(time):
    if isinstance(time, str): raise TypeError(_t("wait() necesita un número, sin comillas", "wait() needs a number, without quotes"))
    if _loop:
        end = S.now() + time
        return _Op(lambda: S.now() >= end)
    S.run(time)
def _print(*a, **k):
    # escribir también tarda un poco en el hub; así un ciclo que solo escribe se acaba
    builtins.print(*a, **k); S.use(1)
class StopWatch:
    def __init__(self): self._t0 = S.now(); self._acc = 0; self._on = True
    def time(self): S.use(); return self._acc + (S.now() - self._t0 if self._on else 0)
    def pause(self): self._acc += S.now() - self._t0 if self._on else 0; self._on = False
    def resume(self):
        if not self._on: self._t0 = S.now(); self._on = True
    def reset(self): self._acc = 0; self._t0 = S.now()
def read_input_byte(last=False, chr=False): S.use(); return None
def _input(prompt=""):
    _print(prompt); S.warn("En el simulador no se puede escribir mientras corre el programa: input() regresa un texto vacío.", "You cannot type while the program runs in the simulator: input() returns empty text."); return ""


class _Multi:
    def __init__(self, cs, race): self.cs, self.race = cs, race
    def __await__(self):
        its = [c.__await__() for c in self.cs]; res = [None] * len(its); live = [True] * len(its)
        try:
            while True:
                for i, it in enumerate(its):
                    if live[i]:
                        try: next(it)
                        except StopIteration as e: res[i] = e.value; live[i] = False
                if not any(live) or (self.race and not all(live)): return tuple(res)
                yield
        finally:
            for i, it in enumerate(its):
                if live[i]: it.close()
def multitask(*coroutines, race=False): return _Multi(coroutines, race)
def run_task(coroutine=None):
    global _loop
    if coroutine is None: return _loop
    if _loop: raise RuntimeError(_t("run_task() no se puede anidar", "run_task() cannot be nested"))
    _loop = True
    try:
        while True:
            try: coroutine.send(None)
            except StopIteration as e: return e.value
            S.tick()
    finally: _loop = False


def _faltan(names): return {n: _missing(n) for n in names.split()}
def _module(name, **kw):
    m = types.ModuleType(name); m.__dict__.update(kw); sys.modules[name] = m; return m
_p = _module("pybricks", __path__=[])
_p.hubs = _module("pybricks.hubs", PrimeHub=PrimeHub, InventorHub=PrimeHub)
_p.pupdevices = _module("pybricks.pupdevices", Motor=Motor, ColorSensor=ColorSensor, **_faltan("UltrasonicSensor ForceSensor DCMotor Light ColorLightMatrix ColorDistanceSensor InfraredSensor TiltSensor PFMotor Remote MarioHub DuploTrain TechnicMoveHub"))
_p.iodevices = _module("pybricks.iodevices", **_faltan("PlayStationController XboxController PUPDevice UARTDevice LWP3Device"))
_p.messaging = _module("pybricks.messaging", BLERadio=BLERadio, **_faltan("AppData HubNetwork"))
_p.parameters = _module("pybricks.parameters", Port=Port, Stop=Stop, Direction=Direction, Color=Color, Button=Button, Side=Side, Axis=Axis, Icon=Icon)
_p.robotics = _module("pybricks.robotics", DriveBase=DriveBase, GyroDriveBase=DriveBase, **_faltan("Car"))
_p.tools = _module("pybricks.tools", wait=wait, StopWatch=StopWatch, multitask=multitask, run_task=run_task, hub_menu=hub_menu, maybe_async=maybe_async, read_input_byte=read_input_byte, Matrix=Matrix, vector=vector, cross=cross)
import math as _math, io as _io
for _n, _r in dict(ustruct="struct", urandom="random", ujson="json").items(): sys.modules[_n] = __import__(_r)
_module("umath", isinfinite=_math.isinf, **{n: v for n, v in vars(_math).items() if n[0] != "_"})
_module("uio", BytesIO=_io.BytesIO, StringIO=_io.StringIO, FileIO=_io.FileIO)
_e = dict(EPERM=1, EIO=5, EAGAIN=11, EBUSY=16, ENODEV=19, EINVAL=22, EOPNOTSUPP=95, ETIMEDOUT=110, ECANCELED=125)
_module("uerrno", errorcode={v: k for k, v in _e.items()}, **_e)
_module("usys", stdin=_io.StringIO(), stdout=sys.stdout, stderr=sys.stdout, version="3.4.0; PistaLibre", version_info=(3, 4, 0), implementation=("micropython", (1, 24, 0, ""), "PistaLibre", 6), exit=sys.exit)
class Poll:
    def __init__(self): self._o = {}
    def register(self, object, eventmask=5): self._o[object] = eventmask
    def unregister(self, object): self._o.pop(object, None)
    def modify(self, object, eventmask):
        if object not in self._o: raise OSError(2)
        self._o[object] = eventmask
    def poll(self, timeout=-1): S.run(max(timeout, 1)); return [(o, 4) for o, m in self._o.items() if m & 4 and o is not sys.modules["usys"].stdin]
    def ipoll(self, timeout=-1, flags=1): return iter(self.poll(timeout))
_module("uselect", poll=Poll, POLLIN=1, POLLOUT=4, POLLERR=8, POLLHUP=16)
_nivel = [0]
def _opt(level=None):
    if level is None: return _nivel[0]
    _nivel[0] = level
_module("micropython", const=lambda x: x, heap_lock=lambda: None, heap_unlock=lambda: 0, kbd_intr=lambda c: None, opt_level=_opt, stack_use=lambda: 0,
        mem_info=lambda *a: _print(_t("El simulador no mide la memoria del hub", "The simulator does not measure the hub memory")), qstr_info=lambda *a: _print(_t("El simulador no mide la memoria del hub", "The simulator does not measure the hub memory")))


class _Equipo:
    """El segundo archivo del alumno: team.py en inglés, equipo.py en español. Se vuelve a leer en cada corrida."""
    code = {}
    @classmethod
    def find_spec(cls, name, path=None, target=None):
        if name in ("time", "utime") and cls.pide(): raise ImportError(_t("Pybricks no tiene la librería time. Para esperar usa wait(1000), en milisegundos.", "Pybricks has no time library. To pause, use wait(1000), in milliseconds."))
        if name not in cls.code: return None
        from importlib.machinery import ModuleSpec
        return ModuleSpec(name, cls)
    @staticmethod
    def pide():  # ¿lo pide el programa del alumno, y no una librería por dentro?
        f = sys._getframe(2)
        while f and "importlib" in f.f_code.co_filename: f = f.f_back
        return bool(f) and f.f_code.co_filename in ("main.py", "equipo.py", "team.py")
    @staticmethod
    def create_module(spec): return None
    @classmethod
    def exec_module(cls, module):
        module.__dict__.update(print=_print, input=_input)
        exec(compile(cls.code[module.__name__], module.__name__ + ".py", "exec"), module.__dict__)
sys.meta_path.insert(0, _Equipo)


def _donde(archivo, ln):
    otro = archivo in ("equipo.py", "team.py")
    return (archivo + ", " if otro else "") + (_t("línea", "line") if otro else _t("Línea", "Line")) + " {}".format(ln)


_PRINCIPAL = re.compile(r"(main|program)\d*$")

def _rutina(frame):
    """Línea de la rutina que se está ejecutando: donde se llama la función, no la línea de adentro.
    Si la rutina va dentro de main(), o en la tarea que arranca run_task, cuenta como rutina."""
    if frame.f_code.co_name == "<module>": return frame.f_lineno
    pila = []
    while frame:
        if frame.f_code.co_filename == "main.py" and frame.f_code.co_name[0] != "<" or frame.f_code.co_name == "<module>" and frame.f_code.co_filename == "main.py": pila.append((frame.f_code, frame.f_lineno))
        frame = frame.f_back
    return _de_rutina(pila[::-1])

def _de_rutina(pila):  # de afuera hacia adentro: (código, línea)
    i = 0
    while i + 1 < len(pila) and (_PRINCIPAL.match(pila[i + 1][0].co_name) or i == 0 and pila[1][0].co_flags & 0x80): i += 1
    return pila[i][1] if pila else 0


def execute(code, equipo="", team=""):
    """Corre el programa del alumno. Devuelve None o el texto del error."""
    global S, _loop
    S, _loop = js.sim, False
    _used.clear()
    for n in [n for n, c in vars(Color).items() if isinstance(c, Color)]: delattr(Color, n)  # los colores propios no pasan al siguiente intento
    for n, c in _COLORES.items(): setattr(Color, n, c)
    _Equipo.code = {"equipo": equipo, "team": team}
    for n in ("equipo", "team"): sys.modules.pop(n, None)
    reloj = sys.modules.pop("time", None)
    sim = S
    def line(frame, event, arg):  # avisa qué línea del alumno se está ejecutando
        if event == "line":
            sim.ln = frame.f_lineno
            sim.top = _rutina(frame)
        return line
    def calls(frame, event, arg): return line if frame.f_code.co_filename == "main.py" else None
    sys.settrace(calls)
    try:
        exec(compile(code, "main.py", "exec"), {"__name__": "__main__", "print": _print, "input": _input})
    except SystemExit:
        return None
    except BaseException as e:
        if "SIM_TIMEUP" in str(e): return None
        if isinstance(e, SyntaxError): return _donde(e.filename, e.lineno) + ": SyntaxError: {}".format(e.msg)
        ln = [(f.filename, f.lineno) for f in traceback.extract_tb(e.__traceback__) if f.filename in ("main.py", "equipo.py", "team.py")]
        pila, tb = [], e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == "main.py" and (tb.tb_frame.f_code.co_name[0] != "<" or tb.tb_frame.f_code.co_name == "<module>"): pila.append((tb.tb_frame.f_code, tb.tb_lineno))
            tb = tb.tb_next
        r = _de_rutina(pila)
        de = _t(" (llamada desde la línea {})", " (called from line {})").format(r) if r and ln and ln[-1] != ("main.py", r) else ""
        return _donde(*(ln[-1] if ln else ("main.py", "?"))) + ": {}: {}".format(type(e).__name__, e) + de
    finally:
        sys.settrace(None)
        if reloj: sys.modules["time"] = reloj
    return None
