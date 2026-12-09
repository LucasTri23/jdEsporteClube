(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const editor = byId("editor");
  const form = byId("itemForm");
  const month = byId("month");
  const status = byId("status");
  const remove = byId("remove");
  const sections = {
    comunicados: {
      title: "Comunicados",
      newLabel: "Novo comunicado",
      editLabel: "Editar comunicado",
      fields: [
        ["titulo", "Título", "text"], ["data", "Data", "date"], ["categoria", "Categoria", "text"],
        ["resumo", "Resumo", "textarea"], ["texto", "Texto completo", "textarea"],
        ["fixado", "Fixar no topo", "checkbox"]
      ]
    },
    agenda: {
      title: "Agenda mensal",
      newLabel: "Novo compromisso",
      editLabel: "Editar compromisso",
      fields: [
        ["titulo", "Título do compromisso (opcional para jogos)", "text", true],
        ["data", "Data", "date"], ["hora", "Horário", "time"], ["categoria", "Categoria", "text"],
        ["tipo", "Tipo (treino, amistoso, reunião…)", "text"], ["local", "Local", "text"],
        ["adversario", "Adversário (opcional)", "text", true]
      ]
    }
  };
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  month.value = today.slice(0, 7);
  let content;
  let section = "comunicados";
  let selected = null;

  function message(text, error = false) {
    status.textContent = text;
    status.toggleAttribute("data-error", error);
  }

  function renderList() {
    const list = byId("items");
    list.replaceChildren();
    const items = content[section].filter((item) => section !== "agenda" || item.data.startsWith(month.value));
    items.sort((a, b) => section === "agenda"
      ? a.data.localeCompare(b.data) || a.hora.localeCompare(b.hora)
      : Number(b.fixado) - Number(a.fixado) || b.data.localeCompare(a.data));
    for (const item of items) {
      const row = document.createElement("li");
      const button = document.createElement("button");
      const detail = document.createElement("small");
      button.type = "button";
      button.textContent = item.titulo || "Joana D'Arc × " + item.adversario;
      if (item.id === selected) button.setAttribute("aria-current", "true");
      detail.textContent = item.data.split("-").reverse().join("/") + (item.hora ? " · " + item.hora : "");
      button.append(detail);
      button.addEventListener("click", () => edit(item));
      row.append(button);
      list.append(row);
    }
    if (!items.length) {
      const empty = document.createElement("li");
      empty.textContent = section === "agenda" ? "Nenhum compromisso neste mês." : "Nenhum comunicado publicado.";
      list.append(empty);
    }
  }

  function edit(item) {
    selected = item?.id ?? null;
    const config = sections[section];
    byId("formTitle").textContent = selected ? config.editLabel : config.newLabel;
    remove.hidden = !selected;
    const fields = byId("fields");
    fields.replaceChildren();
    for (const [name, caption, type, optional] of config.fields) {
      const label = document.createElement("label");
      const input = document.createElement(type === "textarea" ? "textarea" : "input");
      input.name = name;
      if (type !== "textarea") input.type = type;
      if (type === "checkbox") {
        input.checked = Boolean(item?.[name]);
        label.append(input, " " + caption);
      } else {
        input.required = !optional;
        input.maxLength = 10000;
        const date = section === "agenda" && month.value !== today.slice(0, 7) ? month.value + "-01" : today;
        input.value = item?.[name] ?? (type === "date" ? date : "");
        label.append(caption, input);
      }
      fields.append(label);
    }
    renderList();
  }

  function changeSection(next) {
    section = next;
    const config = sections[section];
    document.querySelectorAll("[data-section]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.section === section));
    });
    byId("listTitle").textContent = config.title;
    byId("newItem").textContent = config.newLabel;
    byId("monthFilter").hidden = section !== "agenda";
    edit();
  }

  async function request(options) {
    const response = await fetch("/api/conteudo", options);
    const result = await response.json();
    if (!response.ok) throw new Error(result.erro || "Falha ao acessar o conteúdo.");
    return result;
  }

  async function publish(items, item) {
    editor.inert = true;
    message("Publicando…");
    try {
      content = await request({
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...content, [section]: items })
      });
      if (section === "agenda" && item) month.value = item.data.slice(0, 7);
      edit(item);
      message(item ? "Publicado no site." : "Item excluído do site.");
    } catch (error) {
      message(error.message, true);
    } finally {
      editor.inert = false;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const item = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    if (section === "agenda" && !item.titulo && !item.adversario) {
      message("Informe o título do compromisso ou o adversário.", true);
      return;
    }
    if (section === "comunicados") item.fixado = form.elements.fixado.checked;
    item.id = selected || crypto.randomUUID();
    const items = content[section];
    publish(selected ? items.map((entry) => entry.id === selected ? item : entry) : [...items, item], item);
  });
  remove.addEventListener("click", () => {
    if (selected && confirm("Excluir este item do site?")) publish(content[section].filter((item) => item.id !== selected));
  });
  byId("newItem").addEventListener("click", () => {
    edit();
    byId("fields").querySelector("input").focus();
  });
  month.addEventListener("change", () => {
    if (!month.value) month.value = today.slice(0, 7);
    edit();
  });
  document.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => changeSection(button.dataset.section));
  });
  request().then((data) => {
    content = data;
    changeSection(section);
    editor.hidden = false;
    message("");
  }).catch((error) => message(error.message, true));
})();
