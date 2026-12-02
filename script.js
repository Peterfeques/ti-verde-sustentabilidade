import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://zpvmlgwjjtbohrstqcbb.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable__kvJ4B01ZL3j8GQzErh-LA_Q6Hn1dNs';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function carregarPraticas() {
  const d = await fetch('dados.json').then(r => {
    if (!r.ok) throw new Error('Não foi possível carregar dados.json');
    return r.json();
  });
  const grid = document.querySelector('#praticas-grid');
  grid.replaceChildren();
  d.praticas.forEach((x, i) => {
    const article = document.createElement('article');
    article.className = 'card practice';
    const num = document.createElement('div');
    num.className = 'num';
    num.textContent = `0${i + 1}`;
    const content = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = x.titulo;
    const description = document.createElement('p');
    description.textContent = x.descricao;
    const list = document.createElement('ul');
    x.acoes.forEach(action => {
      const li = document.createElement('li');
      li.textContent = action;
      list.appendChild(li);
    });
    content.append(title, description, list);
    article.append(num, content);
    grid.appendChild(article);
  });
}

function renderInitiatives(rows, label) {
  const grid = document.querySelector('#iniciativas-grid');
  grid.replaceChildren();
  if (!rows.length) {
    const p = document.createElement('p');
    p.textContent = 'Nenhuma iniciativa ativa cadastrada no momento.';
    grid.appendChild(p);
    return;
  }
  rows.forEach(row => {
    const article = document.createElement('article');
    article.className = 'card';
    const small = document.createElement('small');
    small.textContent = row.categorias?.nome || row.tipo || 'Iniciativa';
    const title = document.createElement('h3');
    title.textContent = row.nome;
    const desc = document.createElement('p');
    desc.textContent = row.descricao || '';
    article.append(small, title, desc);
    if (Array.isArray(row.acoes) && row.acoes.length) {
      const heading = document.createElement('strong');
      heading.textContent = 'Ações relacionadas';
      const ul = document.createElement('ul');
      row.acoes.forEach(action => {
        const li = document.createElement('li');
        li.textContent = action.descricao;
        ul.appendChild(li);
      });
      article.append(heading, ul);
    }
    grid.appendChild(article);
  });
}

async function carregarIniciativas() {
  const grid = document.querySelector('#iniciativas-grid');
  try {
    const { data, error } = await supabase
      .from('iniciativas')
      .select('id,nome,descricao,status,categorias(nome),acoes(descricao,status)')
      .eq('status', 'ativo')
      .order('id');
    if (error) throw error;
    const activeRows = (data || []).map(row => ({
      ...row,
      acoes: (row.acoes || []).filter(a => a.status === 'ativo')
    }));
    renderInitiatives(activeRows, 'Supabase');
    const notice = document.querySelector('#db-status');
    if (notice) notice.textContent = 'Iniciativas carregadas do banco de dados Supabase.';
  } catch (error) {
    console.error('Falha ao consultar Supabase:', error);
    try {
      const d = await fetch('dados.json').then(r => r.json());
      renderInitiatives(d.iniciativas || [], 'dados locais');
      const notice = document.querySelector('#db-status');
      if (notice) notice.textContent = 'Não foi possível consultar o banco agora. Exibindo exemplos locais do site.';
    } catch (fallbackError) {
      grid.textContent = 'Não foi possível carregar as iniciativas. Tente novamente mais tarde.';
    }
  }
}

carregarPraticas().catch(error => console.error(error));
carregarIniciativas();
const menu = document.querySelector('#menu');
if (menu) menu.onclick = () => document.querySelector('#links').classList.toggle('open');
