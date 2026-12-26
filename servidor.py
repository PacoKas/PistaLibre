"""Sirve el simulador en esta computadora. Aguanta varias pestañas o niños cargando a la vez."""
import contextlib, functools, http.server, os, socket, sys


class Servidor(http.server.ThreadingHTTPServer):
    request_queue_size = 256  # el normal es 5 y rechaza conexiones cuando cargan varios

    def server_bind(self):
        with contextlib.suppress(Exception):
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        return super().server_bind()


class Pagina(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


if __name__ == "__main__":
    puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
    with contextlib.suppress(OSError), socket.create_connection(("127.0.0.1", puerto), 1):
        sys.exit("El simulador ya estaba prendido en http://localhost:%d" % puerto)
    if socket.has_dualstack_ipv6():
        Servidor.address_family = socket.AF_INET6
    carpeta = os.path.dirname(os.path.abspath(__file__))
    print("PistaLibre está en http://localhost:%d  (cierra esta ventana para apagarlo)" % puerto, flush=True)
    Servidor(("", puerto), functools.partial(Pagina, directory=carpeta)).serve_forever()
