# Joana D'Arc Esporte Clube — site

Site estático (HTML + CSS + JS), sem build. Animações com bibliotecas gratuitas via CDN:
GSAP 3.13 (ScrollTrigger + MotionPath) e Lenis — o mesmo stack usado pelo brief2motion.

## Rodar localmente
```
npx http-server -p 5173 .
```
Abra http://localhost:5173 (abrir o index.html com duplo clique também funciona).

## Atualizar comunicados e agenda
Edite apenas `js/conteudo.js`:
- `COMUNICADOS`: título, data, categoria, resumo, texto, `fixado: true` para fixar no topo.
- `AGENDA`: jogos futuros (os que já passaram somem sozinhos).

Cada comunicado tem link próprio para mandar no WhatsApp: `seusite/#c-<id>`.

## Publicar grátis
Arraste a pasta em https://app.netlify.com/drop, ou suba num repositório e ative o GitHub Pages.

## Estrutura
- `index.html` — página
- `css/style.css` — visual (cores no topo, em `:root`)
- `js/main.js` — animações, lance do gol, comunicados e agenda
- `js/conteudo.js` — conteúdo editável
- `assets/logo.jpg` — escudo
