import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://zpvmlgwjjtbohrstqcbb.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable__kvJ4B01ZL3j8GQzErh-LA_Q6Hn1dNs';
const ADMIN_USER_ID = '4b9b9179-7054-4cf6-aaeb-5f78036ea9b8';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = id => document.getElementById(id);
const loginPanel = $('login-panel');
const appPanel = $('app-panel');
let categories = [];
let initiatives = [];
let actions = [];

function showMessage(id, text, isError = false) {
  const el = $(id);
  el.textContent = text;
  el.classList.remove('admin-hidden', 'error');
  if (isError) el.classList.add('error');
}
function hideMessage(id) {
  $(id).classList.add('admin-hidden');
  $(id).classList.remove('error');
}
function setBusy(button, busy, text) {
  button.disabled = busy;
  if (busy) {
    button.dataset.oldText = button.textContent;
    button.textContent = text || 'Aguarde...';
  } else if (button.dataset.oldText) {
    button.textContent = button.dataset.oldText;
    delete button.dataset.oldText;
  }
}
function makeButton(text, className, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'admin-btn ' + className;
  button.textContent = text;
  button.addEventListener('click', handler);
  return button;
}
function addCell(row, text) {
  const td = document.createElement('td');
  td.textContent = text ?? '';
  row.appendChild(td);
  return td;
}

$('login-form').addEventListener('submit', async event => {
  event.preventDefault();
  hideMessage('login-message');
  const button = $('login-button');
  setBusy(button, true, 'Entrando...');
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: $('login-email').value.trim(),
      password: $('login-password').value
    });
    if (error) throw error;
    if (data.user?.id !== ADMIN_USER_ID) {
      await supabase.auth.signOut();
      throw new Error('Esta conta não está autorizada como administradora deste projeto.');
    }
    $('login-password').value = '';
    await openAdmin();
  } catch (error) {
    showMessage('login-message', error.message || 'Não foi possível entrar. Confira e-mail e senha.', true);
  } finally {
    setBusy(button, false);
  }
});

$('logout-button').addEventListener('click', async () => {
  await supabase.auth.signOut();
  appPanel.classList.add('admin-hidden');
  loginPanel.classList.remove('admin-hidden');
  showMessage('login-message', 'Você saiu da área administrativa.');
});

async function verifyAdmin() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user || data.user.id !== ADMIN_USER_ID) {
    await supabase.auth.signOut();
    throw new Error('Sessão sem permissão administrativa. Entre com a conta administradora.');
  }
  return data.user;
}

async function openAdmin() {
  await verifyAdmin();
  loginPanel.classList.add('admin-hidden');
  appPanel.classList.remove('admin-hidden');
  try {
    await loadAll();
  } catch (error) {
    showMessage('initiative-message', error.message || 'Login realizado, mas não foi possível carregar as tabelas.', true);
  }
}

async function loadAll() {
  const [catResult, initiativeResult, actionResult] = await Promise.all([
    supabase.from('categorias').select('id,nome').order('nome'),
    supabase.from('iniciativas').select('id,categoria_id,nome,descricao,status,updated_at').order('id'),
    supabase.from('acoes').select('id,iniciativa_id,descricao,status,created_at').order('id')
  ]);
  if (catResult.error) throw catResult.error;
  if (initiativeResult.error) throw initiativeResult.error;
  if (actionResult.error) throw actionResult.error;
  categories = catResult.data || [];
  initiatives = initiativeResult.data || [];
  actions = actionResult.data || [];
  renderCategoryOptions();
  renderInitiativeOptions();
  renderInitiatives();
  renderActions();
}

function renderCategoryOptions() {
  const select = $('initiative-category');
  select.replaceChildren();
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.nome;
    select.appendChild(option);
  });
}
function renderInitiativeOptions() {
  const select = $('action-initiative');
  select.replaceChildren();
  initiatives.forEach(item => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.nome + (item.status === 'inativo' ? ' (inativa)' : '');
    select.appendChild(option);
  });
}

function renderInitiatives() {
  const body = $('initiative-rows');
  body.replaceChildren();
  initiatives.forEach(item => {
    const row = document.createElement('tr');
    const category = categories.find(c => c.id === item.categoria_id);
    addCell(row, category?.nome || '—');
    addCell(row, item.nome);
    addCell(row, item.status === 'ativo' ? 'Ativa' : 'Inativa');
    const options = document.createElement('td');
    options.append(
      makeButton('Editar', 'secondary', () => editInitiative(item)),
      makeButton(item.status === 'ativo' ? 'Desativar' : 'Reativar', item.status === 'ativo' ? 'danger' : 'secondary', () => toggleInitiative(item))
    );
    row.appendChild(options);
    body.appendChild(row);
  });
  if (!initiatives.length) {
    const row = document.createElement('tr'); const cell = document.createElement('td');
    cell.colSpan = 4; cell.textContent = 'Nenhuma iniciativa cadastrada.';
    row.appendChild(cell); body.appendChild(row);
  }
}

function renderActions() {
  const body = $('action-rows');
  body.replaceChildren();
  actions.forEach(item => {
    const initiative = initiatives.find(i => i.id === item.iniciativa_id);
    const row = document.createElement('tr');
    addCell(row, initiative?.nome || 'Iniciativa não encontrada');
    addCell(row, item.descricao);
    addCell(row, item.status === 'ativo' ? 'Ativa' : 'Inativa');
    const options = document.createElement('td');
    options.append(
      makeButton('Editar', 'secondary', () => editAction(item)),
      makeButton(item.status === 'ativo' ? 'Desativar' : 'Reativar', item.status === 'ativo' ? 'danger' : 'secondary', () => toggleAction(item))
    );
    row.appendChild(options); body.appendChild(row);
  });
  if (!actions.length) {
    const row = document.createElement('tr'); const cell = document.createElement('td');
    cell.colSpan = 4; cell.textContent = 'Nenhuma ação cadastrada.';
    row.appendChild(cell); body.appendChild(row);
  }
}

function clearInitiativeForm() {
  $('initiative-form').reset();
  $('initiative-id').value = '';
  $('initiative-status').value = 'ativo';
  $('initiative-save').textContent = 'Salvar iniciativa';
  hideMessage('initiative-message');
}
function editInitiative(item) {
  $('initiative-id').value = item.id;
  $('initiative-category').value = String(item.categoria_id || '');
  $('initiative-name').value = item.nome;
  $('initiative-description').value = item.descricao || '';
  $('initiative-status').value = item.status;
  $('initiative-save').textContent = 'Atualizar iniciativa';
  $('initiative-form').scrollIntoView({behavior:'smooth',block:'start'});
}
$('initiative-cancel').addEventListener('click', clearInitiativeForm);

$('initiative-form').addEventListener('submit', async event => {
  event.preventDefault(); hideMessage('initiative-message');
  const id = $('initiative-id').value;
  const payload = {
    categoria_id: Number($('initiative-category').value),
    nome: $('initiative-name').value.trim(),
    descricao: $('initiative-description').value.trim(),
    status: $('initiative-status').value
  };
  if (!payload.nome) return showMessage('initiative-message', 'Informe o nome da iniciativa.', true);
  const button = $('initiative-save'); setBusy(button, true, 'Salvando...');
  try {
    let result;
    if (id) result = await supabase.from('iniciativas').update({...payload, updated_at:new Date().toISOString()}).eq('id', Number(id));
    else result = await supabase.from('iniciativas').insert(payload);
    if (result.error) throw result.error;
    clearInitiativeForm(); await loadAll();
    showMessage('initiative-message', id ? 'Iniciativa atualizada.' : 'Iniciativa cadastrada.');
  } catch (error) {
    showMessage('initiative-message', error.message || 'Falha ao salvar iniciativa.', true);
  } finally { setBusy(button, false); }
});

async function toggleInitiative(item) {
  const status = item.status === 'ativo' ? 'inativo' : 'ativo';
  if (!confirm(`${status === 'inativo' ? 'Desativar' : 'Reativar'} a iniciativa "${item.nome}"?`)) return;
  try {
    const { error } = await supabase.from('iniciativas').update({status,updated_at:new Date().toISOString()}).eq('id', item.id);
    if (error) throw error;
    await loadAll(); showMessage('initiative-message', `Iniciativa ${status === 'ativo' ? 'reativada' : 'desativada'}.`);
  } catch (error) { showMessage('initiative-message', error.message, true); }
}

function clearActionForm() {
  $('action-form').reset(); $('action-id').value=''; $('action-status').value='ativo';
  hideMessage('action-message');
}
function editAction(item) {
  $('action-id').value=item.id;
  $('action-initiative').value=String(item.iniciativa_id);
  $('action-description').value=item.descricao;
  $('action-status').value=item.status;
  $('action-form').scrollIntoView({behavior:'smooth',block:'start'});
}
$('action-cancel').addEventListener('click', clearActionForm);

$('action-form').addEventListener('submit', async event => {
  event.preventDefault(); hideMessage('action-message');
  const id=$('action-id').value;
  const payload={iniciativa_id:Number($('action-initiative').value),descricao:$('action-description').value.trim(),status:$('action-status').value};
  if (!payload.descricao) return showMessage('action-message','Informe a descrição da ação.',true);
  const button=event.submitter; setBusy(button,true,'Salvando...');
  try {
    let result;
    if (id) result=await supabase.from('acoes').update(payload).eq('id',Number(id));
    else result=await supabase.from('acoes').insert(payload);
    if(result.error) throw result.error;
    clearActionForm(); await loadAll(); showMessage('action-message',id?'Ação atualizada.':'Ação cadastrada.');
  } catch(error) {
    showMessage('action-message',error.message||'Falha ao salvar ação.',true);
  } finally { setBusy(button,false); }
});

async function toggleAction(item) {
  const status=item.status==='ativo'?'inativo':'ativo';
  if(!confirm(`${status==='inativo'?'Desativar':'Reativar'} esta ação?`)) return;
  try {
    const {error}=await supabase.from('acoes').update({status}).eq('id',item.id);
    if(error) throw error;
    await loadAll(); showMessage('action-message',`Ação ${status==='ativo'?'reativada':'desativada'}.`);
  } catch(error) { showMessage('action-message',error.message,true); }
}

(async () => {
  try {
    const {data,error}=await supabase.auth.getSession();
    if(error) throw error;
    if(data.session) await openAdmin();
  } catch(error) {
    showMessage('login-message',error.message||'Não foi possível verificar a sessão.',true);
  }
})();
