# Perfis e kiosk — 08/11/2026

QLC+5.2.2 e Chromium reais, somente cópia Loopback. Sem saída para aparelhos.

- `web.json`: PIN, quatro/cinco abas, retorno, reload/reconexão e dez layouts.
- `tablet.json`:50 navegações em dez layouts; user-agents Samsung/Safari em Chromium, sem ensaio nesses navegadores reais.
- `marcacao-web.json`: regressão de memórias A/B, tempos e layouts após liberar o modo Técnico.
- `auditoria.json`: guarda vigente das80 memórias, auditoria estática com XSD oficial e integridade dos pacotes.
- Desktop: digitação real com XTest; inspeção visual confirmou erro com0000, acesso com4826 e novo pedido ao retornar sem Remember. Prints `desktop-pin.png` e `desktop-tecnico.png`.
- Kiosk: iniciado com --kiosk; menus e edição ocultos, quatro cabeçalhos na GUI e cinco páginas na API. Em Xvfb sem WM, a janela foi redimensionada para1920×1080; essa limitação e a preferência por modo normal para configuração estão no guia. Windows não foi ensaiado.

[Operador no celular](web-operador-mobile.png) · [Entrada por PIN](web-pin-mobile.png) · [Técnico no celular](web-tecnico-mobile.png) · [Operador no desktop web](web-operador-desktop.png) · [PIN nativo](desktop-pin.png) · [Kiosk](desktop-kiosk.png)
