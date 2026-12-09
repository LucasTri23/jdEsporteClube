const http = require("node:http");
const { mkdir, readFile, rename, unlink, writeFile } = require("node:fs/promises");
const { dirname, join, resolve } = require("node:path");
const { createHash, timingSafeEqual, randomUUID } = require("node:crypto");

const dataFile = resolve(process.env.DATA_FILE || join(__dirname, "data", "conteudo.json"));
const password = process.env.ADMIN_PASSWORD;
const digest = (value) => createHash("sha256").update(value).digest();
const expected = password && digest("Basic " + Buffer.from("admin:" + password).toString("base64"));

global.window = {};
require("./js/conteudo.js");
const initial = {
  comunicados: window.COMUNICADOS,
  agenda: window.AGENDA.map((item, index) => ({ ...item, id: "evento-" + (index + 1) })),
  revisao: 0
};
delete global.window;

const files = {
  "/": ["index.html", "text/html"],
  "/index.html": ["index.html", "text/html"],
  "/admin": ["admin.html", "text/html"],
  "/css/style.css": ["css/style.css", "text/css"],
  "/css/admin.css": ["css/admin.css", "text/css"],
  "/js/main.js": ["js/main.js", "text/javascript"],
  "/js/admin.js": ["js/admin.js", "text/javascript"],
  "/js/conteudo.js": ["js/conteudo.js", "text/javascript"],
  "/assets/logo.jpg": ["assets/logo.jpg", "image/jpeg"]
};

function respond(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

async function load() {
  try {
    return JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return initial;
    throw error;
  }
}

function validItems(items, fields, extra) {
  return Array.isArray(items) && new Set(items.map((item) => item?.id)).size === items.length &&
    items.every((item) => item && typeof item.id === "string" && /^[a-z0-9-]{1,80}$/.test(item.id) &&
      fields.every((key) => typeof item[key] === "string" && item[key].trim() && item[key].length <= 10000) &&
      /^\d{4}-\d{2}-\d{2}$/.test(item.data) && new Date(item.data).toJSON()?.slice(0, 10) === item.data &&
      extra(item));
}

let writes = Promise.resolve();
const server = http.createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0];
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    if (path === "/admin" || (path === "/api/conteudo" && req.method === "PUT")) {
      if (!expected) return respond(res, 503, { erro: "Configure ADMIN_PASSWORD no servidor para ativar o painel." });
      if (!timingSafeEqual(digest(req.headers.authorization || ""), expected)) {
        res.setHeader("WWW-Authenticate", 'Basic realm="Painel do clube", charset="UTF-8"');
        return respond(res, 401, { erro: "Entre com as credenciais do painel." });
      }
    }
    if (path === "/api/conteudo" && req.method === "GET") return respond(res, 200, await load());
    if (path === "/api/conteudo" && req.method === "PUT") {
      if (req.headers["content-type"] !== "application/json" || req.headers["sec-fetch-site"] === "cross-site") {
        return respond(res, 415, { erro: "Envie os dados pelo painel." });
      }
      let raw = "";
      for await (const chunk of req.setEncoding("utf8")) {
        raw += chunk;
        if (raw.length > 1_000_000) return respond(res, 413, { erro: "Conteúdo grande demais." });
      }
      let input;
      try { input = JSON.parse(raw); } catch { return respond(res, 400, { erro: "JSON inválido." }); }
      if (!validItems(input?.comunicados, ["titulo", "data", "categoria", "resumo", "texto"], (item) => typeof item.fixado === "boolean") ||
          !validItems(input?.agenda, ["data", "hora", "categoria", "local", "tipo"], (item) =>
            /^([01]\d|2[0-3]):[0-5]\d$/.test(item.hora) && typeof item.adversario === "string" &&
            item.adversario.length <= 10000 && (item.titulo === undefined ||
              (typeof item.titulo === "string" && item.titulo.length <= 10000)) &&
            Boolean(item.adversario.trim() || item.titulo?.trim()))) {
        return respond(res, 400, { erro: "Confira os campos dos comunicados e compromissos." });
      }
      const save = writes.then(async () => {
        const current = await load();
        if (input.revisao !== current.revisao) {
          return respond(res, 409, { erro: "O conteúdo mudou em outra sessão. Reabra o painel antes de publicar." });
        }
        const next = { comunicados: input.comunicados, agenda: input.agenda, revisao: current.revisao + 1 };
        await mkdir(dirname(dataFile), { recursive: true });
        const temporary = dataFile + "." + randomUUID() + ".tmp";
        try {
          await writeFile(temporary, JSON.stringify(next, null, 2) + "\n");
          await rename(temporary, dataFile);
        } finally {
          await unlink(temporary).catch(() => {});
        }
        respond(res, 200, next);
      });
      writes = save.catch(() => {});
      await save;
      return;
    }
    if (req.method === "GET" && Object.hasOwn(files, path)) {
      const [file, type] = files[path];
      const body = await readFile(join(__dirname, file));
      res.writeHead(200, { "Content-Type": type + (type.startsWith("image/") ? "" : "; charset=utf-8"), "Cache-Control": "no-cache" });
      return res.end(body);
    }
    respond(res, 404, { erro: "Página não encontrada." });
  } catch (error) {
    console.error(error);
    if (!res.headersSent) respond(res, 500, { erro: "Falha ao acessar o conteúdo do site." });
  }
});

server.listen(Number(process.env.PORT || 5173), process.env.HOST || "127.0.0.1", () => {
  console.log("Site disponível em http://" + server.address().address + ":" + server.address().port);
});
