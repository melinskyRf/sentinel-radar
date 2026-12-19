# SentinelRadar

Demonstração visual de sistemas de radar com seções de tecnologia e operações.

## Como explorar

Abra a demonstração, acompanhe a animação e compare as seções de sistemas e operações em telas de diferentes larguras.

## Desenvolvimento local

O projeto usa React, TypeScript e Vite. Use Node.js 22.13+ e npm. Na raiz do repositório, execute

```sh
npm ci --legacy-peer-deps
```

Inicie com `npm run dev` e abra o endereço indicado pelo terminal.

## Onde alterar

- [Estrutura da aplicação](src/App.tsx)
- [`src/components/DemoSection.tsx`](src/components/DemoSection.tsx)
- [Dependências e comandos](package.json)

O cenário é ilustrativo. Para ajustar o efeito visual, revise ParticlesCanvas e o comportamento da tela inicial de carregamento.

## Validação e publicação

Use `npm test` para rodar a suíte local. Use `npm run lint` para verificar o código. Gere a versão de produção com `npm run build`. Publique o conteúdo de `dist/`. Configure o servidor para devolver `index.html` ao abrir uma rota do aplicativo diretamente.
