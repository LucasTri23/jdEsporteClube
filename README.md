# Joana D'Arc Esporte Clube — site

Site em HTML, CSS e JS, sem build, com servidor Node.js para publicação pelo painel.
Animações com bibliotecas gratuitas via CDN:
GSAP 3.13 (ScrollTrigger + MotionPath) e Lenis — o mesmo stack usado pelo brief2motion.

## Rodar o site e o painel

Com Node.js 22 ou superior, execute no PowerShell:

```powershell
$senha = Read-Host 'Senha do painel' -AsSecureString
$env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $senha).Password
node server.cjs
```

Abra o site em http://localhost:5173 e acesse **Painel administrativo** no rodapé.
Entre como `admin` com a senha que você definiu. O painel permite publicar, editar
e excluir comunicados e compromissos. A agenda abre no mês atual e permite consultar outros meses.

Cada comunicado tem link próprio para mandar no WhatsApp: `seusite/#c-<id>`.

## Onde os dados ficam

Na primeira execução, o site carrega os exemplos de `js/conteudo.js`. Na primeira
publicação pelo painel, o servidor grava `data/conteudo.json`. Faça backup desse
arquivo para preservar o conteúdo publicado. A variável `DATA_FILE` permite indicar
outro caminho para o mesmo arquivo, como um diretório em um volume persistente.

## Hospedar com o painel

Use uma hospedagem que execute `node server.cjs`, ofereça HTTPS e mantenha um disco
persistente. Configure `ADMIN_PASSWORD` como segredo, `HOST=0.0.0.0` quando exigido
pela hospedagem e `DATA_FILE` apontando para o arquivo no volume persistente.
O servidor usa a variável `PORT` da hospedagem e deve rodar em uma única instância.

Abrir o `index.html` diretamente ou publicar em uma hospedagem estática exibe
o conteúdo de `js/conteudo.js`. A publicação pelo painel requer o servidor.

## Estrutura
- `index.html` — página
- `css/style.css` — visual (cores no topo, em `:root`)
- `js/main.js` — animações, lance do gol, comunicados e agenda
- `js/conteudo.js` — conteúdo inicial
- `admin.html` e `js/admin.js` — painel administrativo
- `server.cjs` — servidor, autenticação e armazenamento
- `assets/logo.jpg` — escudo
