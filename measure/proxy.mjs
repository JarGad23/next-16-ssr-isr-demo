// Round-robin load balancer in front of several `next start` instances, like a container platform.
// node measure/proxy.mjs 3600 A=3601 B=3602
// Adds `x-demo-instance` to every response so the measuring script can show who answered.
import http from "node:http";

const [port, ...targets] = process.argv.slice(2);
const upstreams = targets.map((t) => {
  const [name, upstreamPort] = t.split("=");
  return { name, port: Number(upstreamPort) };
});
let next = 0;

http
  .createServer((req, res) => {
    const target = upstreams[next];
    next = (next + 1) % upstreams.length;
    const upstream = http.request(
      { host: "127.0.0.1", port: target.port, path: req.url, method: req.method, headers: req.headers },
      (up) => {
        res.writeHead(up.statusCode ?? 502, { ...up.headers, "x-demo-instance": target.name });
        up.pipe(res);
      },
    );
    upstream.on("error", (err) => {
      res.writeHead(502, { "x-demo-instance": target.name });
      res.end(`upstream ${target.name} error: ${err.message}`);
    });
    req.pipe(upstream);
  })
  .listen(Number(port), () => console.log(`proxy on http://localhost:${port} → ${targets.join(", ")}`));
