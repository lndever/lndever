# WebNova — site de vendas de sites

Landing page profissional com fundo 3D (Three.js), vídeo de fundo, demonstração do projeto TourMix, serviços, processo, planos e contato via WhatsApp. Site estático: sem build, sem dependências para instalar.

## Arquivos

- `index.html` — conteúdo e textos
- `style.css` — visual
- `main.js` — animações 3D, WhatsApp e interações

## O que você precisa ajustar

1. **WhatsApp**: em `main.js`, troque `WHATSAPP` pelo seu número (DDI + DDD + número, só dígitos).
2. **Nome da marca**: procure por `WebNova` no `index.html` e troque pelo seu.
3. **Vídeo de fundo**: coloque um arquivo `hero.mp4` na mesma pasta (ideal: até 5–8 MB, 1080p, sem áudio, loop de 10–20 s). Sem o arquivo, o fundo 3D continua funcionando normalmente.
4. **Preços dos planos**: edite a seção `#planos` no `index.html`.
5. **Cores**: variáveis no início do `style.css` (`--a`, `--b`, `--c`).

## Testar no computador

Abra o `index.html` por um servidor local (o módulo 3D não carrega com duplo clique em alguns navegadores):

```bash
python -m http.server 8000
# abra http://localhost:8000
```

## Subir no GitHub e publicar grátis (GitHub Pages)

```bash
git init
git add .
git commit -m "Primeira versão do site"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

Depois, no repositório: **Settings → Pages → Branch: `main` / pasta `/ (root)` → Save**. O site fica em `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/`. Para usar domínio próprio, configure em **Settings → Pages → Custom domain**.

## Observações

- A vitrine do TourMix usa um `iframe`. Se o navegador bloquear a exibição, o link "Abrir ↗" e o botão abaixo levam ao site real.
- O texto "20 dias em média*" e os valores dos planos são exemplos: troque por informações reais suas.
