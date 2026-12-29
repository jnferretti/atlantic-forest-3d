// Fontes para conferência visual. As imagens não integram as texturas.
function flora(id,cidade,nota){
  return {url:'https://floradigital.ufsc.br/open_sp.php?img='+id,
    fonte:'Flora Digital · '+cidade+', SC',nota};
}
export const referenciasCasca={
  33:flora(20351,'Brusque','A superfície uniforme e os sulcos rasos foram inspirados no exemplar de Brusque.'),
  39:{url:'https://www.gov.br/jbrj/pt-br/centrais-de-conteudo/publicacoes/ebook_guia-tingua-1.pdf/@@display-file/file#page=35',
    fonte:'Jardim Botânico do Rio de Janeiro · Tinguá, p. 35',
    nota:'As figuras A e B mostram a casca. Procure escamas finas e irregulares e pequenos poros (lenticelas).'},
  43:flora(20027,'Itapoá','Compare a superfície intacta ao redor do corte. A área alaranjada é interna.'),
  44:flora(20878,'Guaramirim','Observe as áreas castanho-avermelhadas entre as placas de casca.'),
  45:flora(20076,'Itapoá','A superfície escura ao redor do corte orientou a reconstrução. As raízes externas são modeladas separadamente.'),
  49:flora(27926,'Indaial','Observe como as fissuras longitudinais se dividem e se reencontram.')
};

export function mostrarReferenciaCasca(campo,perfil){
  const ref=referenciasCasca[perfil];
  campo.replaceChildren();
  campo.hidden=!ref;
  if(!ref)return;
  const link=document.createElement('a');
  link.href=ref.url;
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.textContent='Conferir casca · '+ref.fonte+' ↗';
  campo.append(link,document.createElement('br'),ref.nota);
}
