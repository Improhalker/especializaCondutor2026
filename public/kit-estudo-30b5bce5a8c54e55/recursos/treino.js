const blocos = JSON.parse(document.querySelector('#banco').textContent);
const byId = id => document.getElementById(id);
const seletor = byId('bloco');
let fila = [], cursor = 0, erros = [], corrigido = false;
function iniciar(indices) {
  fila = indices;
  cursor = 0;
  erros = [];
  byId('inicio').hidden = true;
  byId('resultado').hidden = true;
  byId('sessao').hidden = false;
  mostrar();
}
function mostrar() {
  corrigido = false;
  const q = blocos[seletor.selectedIndex][fila[cursor]];
  byId('etapa').textContent = seletor.value + ' · Questão ' + (fila[cursor]+1) + ' · ' + (cursor+1) + ' de ' + fila.length;
  byId('enunciado').textContent = q[1];
  byId('opcoes').replaceChildren();
  q[2].forEach((opt,i) => {
    const label = document.createElement('label');
    label.className = 'option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'resposta';
    input.value = i;
    input.required = true;
    label.append(input, document.createTextNode('ABCD'[i] + '. ' + opt));
    byId('opcoes').append(label);
  });
  byId('feedback').textContent = '';
  byId('acao').textContent = 'Conferir resposta';
  byId('enunciado').focus();
}
byId('comecar').onclick = () => iniciar(blocos[seletor.selectedIndex].map((_,i)=>i));
byId('form').onsubmit = event => {
  event.preventDefault();
  const q = blocos[seletor.selectedIndex][fila[cursor]];
  if (!corrigido) {
    const acerto = Number(document.querySelector('input[name=resposta]:checked').value) === q[3];
    if (!acerto) erros.push(fila[cursor]);
    byId('feedback').textContent = (acerto ? 'Você acertou. ' : 'Revise esta regra. ') + 'Resposta ' + 'ABCD'[q[3]] + ' — ' + q[2][q[3]] + ' ' + q[4];
    byId('opcoes').querySelectorAll('input').forEach(el=>el.disabled=true);
    byId('acao').textContent = cursor+1 < fila.length ? 'Próxima questão' : 'Ver meu resultado';
    corrigido = true;
    return;
  }
  if (++cursor < fila.length) { mostrar(); return; }
  byId('sessao').hidden = true;
  byId('resultado').hidden = false;
  byId('placar').textContent = (fila.length-erros.length) + ' de ' + fila.length + ' acertos';
  byId('rever').textContent = erros.length ? seletor.value + ' · Leve ao caderno de erros as questões ' + erros.map(i=>i+1).join(', ') + '.' : 'Você acertou todo o bloco. Use os cartões para testar o que lembra amanhã.';
  byId('repetir').hidden = !erros.length;
  byId('placar').focus();
};
byId('repetir').onclick = () => iniciar(erros.slice());
byId('outro').onclick = () => { byId('resultado').hidden=true; byId('inicio').hidden=false; seletor.focus(); };
