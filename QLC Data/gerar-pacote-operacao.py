"""Empacota o projeto vigente com todos os perfis locais necessários ao QLC+."""
from pathlib import Path
from lxml import etree as E
import hashlib,json,zipfile
BASE=Path(__file__).resolve().parent

def gerar():
    project=BASE/'infraestrutura-iluminacao-igreja-univ1.qxw'
    files={project.name:project.read_bytes()}
    models={}
    for profile in sorted((BASE/'perfis-orcamento').glob('*.qxf')):
        root=E.parse(str(profile)).getroot();ns={'q':root.nsmap[None]}
        manufacturer=root.findtext('q:Manufacturer',namespaces=ns);model=root.findtext('q:Model',namespaces=ns)
        name=(manufacturer+'-'+model).replace(' ','-')+'.qxf'
        if name in files:
            raise ValueError('Perfil duplicado no pacote: '+name)
        files[name]=profile.read_bytes()
        models[manufacturer,model]={mode.get('Name'):len(mode.findall('q:Channel',ns)) for mode in root.findall('q:Mode',ns)}
    root=E.parse(str(project)).getroot();ns={'q':root.nsmap[None]}
    for fixture in root.findall('q:Engine/q:Fixture',ns):
        key=tuple(fixture.findtext('q:'+tag,namespaces=ns) for tag in ['Manufacturer','Model'])
        mode=fixture.findtext('q:Mode',namespaces=ns)
        if models.get(key,{}).get(mode)!=int(fixture.findtext('q:Channels',namespaces=ns)):
            raise ValueError('Perfil/modo incompatível no pacote: '+str(key)+' / '+str(mode))
    files['LEIA-ME.txt']='''IEVVA — QLC+ 5.2.2

1. Feche o QLC+, extraia TODOS os arquivos deste ZIP para uma pasta e abra o QXW dessa pasta. Não abra dentro do ZIP e mantenha os oito QXFs junto do projeto.
2. Use modo de operação. Os MOVEs são manuais e abrem apagados, com Pan 170 / Tilt 127 (50%/100% no mapa) com Uniforme CH12=64.
3. Na aba MOVIMENTOS: ACENDER MOVES liga os quatro e APAGAR MOVES apaga os quatro, ambos com fade fixo de0,7s; BRILHO / 4 MOVEs em MOVIMENTOS ajusta o grupo; em MOVIMENTO AVANÇADO, BRILHO ajusta cada um. APAGAR MOVES apaga somente os quatro, sem alterar a posição.
4. CONTROLE MANUAL libera os pads. Os grupos 1/4, 2/3 e A 1/2 x B 3/4 centralizam primeiro; espelham apenas Pan e mantêm Tilt igual. As cenas de CULTO e FORMATURA acendem os quatro MOVEs a 100%. APAGAR CULTO apaga também os MOVEs. Os focos são escolhidos em MOVIMENTOS.
5. Endereços preservados: MOVE 01 A201; MOVE 02 A221; MOVE 03 A241; MOVE 04 A261. Modo do projeto: 14CH. CH6 dimmer; CH7=0/251–255 contínua, 1–250 estrobo. Controles de estrobo dos MOVEs retirados da console. Reset CH14 sem controle. Conferir modo/endereço no aparelho.
6. O Universo 3 utiliza somente Loopback interno (entrada e saída, linha 0). A saída USB física fica no Universo 1, com a configuração anterior.

Se o pad se mover sem mudar o Pan/Tilt no Monitor DMX, confira os perfis locais e CONTROLE MANUAL. Se os valores mudarem no Monitor DMX mas o aparelho não responder, confira modo, endereço e recepção DMX no equipamento.
PAN (%) / TILT (%) mostram a posição lógica aplicada após os limites. MOVIMENTO AVANÇADO > AJUSTES DOS MOVEs tem EFEITOS, POSICOES e MARCACAO. Em POSICOES, escolha um dos onze focos e ajuste Pan/Tilt de cada MOVE. Editar não movimenta; chame o foco em MOVIMENTOS para testar. Use Salvar no QLC+ (Ctrl+S) para gravar no QXW. No navegador, EDITAR POSIÇÕES permite digitar os mesmos valores e ATUALIZAR POSIÇÕES os envia ao projeto aberto. Referências físicas DMX: Pan zero 170, extremos 210/130; Tilt zero 127, extremo 17. Pan relativo: 0%=210, 50%=170, 100%=130; Tilt relativo: 0%=17, 50%=72, 100%=127. Editor e indicadores usam essas referências. As memórias Pan foram convertidas, preservando os destinos físicos calibrados. MOVEs abrem apagados mesmo após salvar acesos. A interface web não oferece edição de limites; os valores gravados no projeto permanecem ativos. As dez cenas possuem referência física anterior registrada; os valores atuais incluem os ajustes do operador recebidos na main2a168a4. Referências anteriores permanecem nos backups; confira novos ajustes no local. Nenhum foco é chamado na abertura.
CENTRALIZAR OS QUATRO fica no topo das duas páginas. CORREDOR CENTRAL tem oito valores individuais e começa como cópia do centro editável, aguardando calibração física. MOVIMENTO ALEATORIO inclui todas as onze posições, inclusive Corredor Central, com transição0,438s e pausa0,625s após a chegada, sem repetição imediata. Clicar novamente para. Chamar posição/manual/sincronismo/marcação, apagar e PARAR EFEITOS também cancelam. Não muda brilho nem cor. Padrão retorna a Uniforme, mantendo a cor. Fade padrão das cenas0,7s; marcação A/B e passos de ritmos mantêm tempos específicos.
MOVIMENTOS tem as cores dos MOVEs: Branco CH8=0, Azul=55, Âmbar=110 e Vermelho=20; o ajuste manual de CH8 fica no avançado.
GERAL e BLACKOUT continuam controles globais de intensidade, independentes das cenas.
MARCAÇÃO DE CENA: em MOVIMENTOS, iniciar/reiniciar ou parar acompanhamento. Configure A e B individualmente em MOVIMENTO AVANÇADO > MARCACAO; em TEMPOS ajuste os quatro tempos. O controle de liberação foi substituído por TEMPO DE ESPERA APOS PISCA (0–120s, padrão2s). Editar não move os aparelhos; salve no QLC+ para manter os ajustes. Ao iniciar:100% de brilho/luz contínua, chegada a A, espera fixa de 1 s, um breve apagamento de sinal, espera após pisca configurada (padrão2s), acompanhamento até B e retenção. Cor/gobo/prisma/foco preservados. Primeira validação física de A/B confirmada pelo operador em09/11/2026, commit730cf65; chegada1s, percurso20s e sinal0,1s preservados; a liberação ativa nessa referência histórica foi substituída pelo novo tempo de espera após pisca. O push710f355/merge37529de atualizou B, percurso7s e espera0s; esses valores atuais são preservados. O QXW conserva os valores salvos; não restaurar os defaults provisórios50/100%. O arquivo atual inclui três áreas de configuração: EFEITOS, POSICOES e MARCACAO.
ACESSO TECNICO: PIN inicial4826 na aba MOVIMENTO AVANCADO do desktop e na engrenagem da web. A web abre em Operador; cadeado aberto encerra acesso; recarregar ou desconectar bloqueia novamente. Para kiosk no Windows, crie um atalho com o executável, --kiosk e o caminho do QXW, ambos os caminhos entre aspas. Feche o QLC+ antes de trocar entre kiosk e modo normal. Configure/salve no modo normal.
PAR LEDs ativos: 01–16. Os quatro de reserva estão fora do projeto. Em OUTRAS LUZES, a barra BRANCO controla diretamente o CH5 dos quatro estrobos. O botão BRANCO da paleta coloca a barra em 100%; as outras cores e cenas de CULTO colocam em 0%. Depois da seleção, use a barra para dosar o branco.
'''.encode('utf-8')
    files['manifesto.json']=(json.dumps({name:hashlib.sha256(data).hexdigest() for name,data in files.items()},ensure_ascii=False,indent=2)+'\n').encode()
    archive=BASE/'pacote-operacao-ievva.zip'
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
        for name,data in files.items():
            # Metadados fixos evitam diferenças binárias sem mudança no conteúdo.
            info=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0))
            info.create_system=3
            info.external_attr=0o100644 << 16
            info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info,data)
    print('Pacote gerado:',archive.name,'com',len(models),'perfis locais')
    return archive
if __name__=='__main__':gerar()
