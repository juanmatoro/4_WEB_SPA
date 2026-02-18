export let theme = "light";

// CAMBIO 1 respecto a main.js: Se reordena la lógica de navigate.
// En main.js se hacía pushState ANTES de comprobar si el path estaba vacío,
// lo que podía provocar una URL incorrecta en el historial.
// Ahora primero se normaliza el path (si está vacío se asigna 'home'),
// y luego pushState usa "/" para la ruta home en vez de "home",
// consiguiendo una URL más limpia en la barra del navegador.
const navigate = (url = "") => {
    let path = url.split("/").pop();
    if(!path) path = 'home'
    history.pushState({}, null, path === 'home' ? "/" : path)
    console.log("navegando a " + path);
    const sectionElements = document.querySelectorAll('main>section')
    // console.log(sectionElements)
    sectionElements.forEach(section =>{
        if (section.id === path) {
            section.hidden = false
        } else {
            section.hidden = true
        }
    })
};

const handleChange = (event) => {
    const element = event.target;
    theme = element.checked ? "dark" : "light";
    console.log(theme);
};

// CAMBIO 2 respecto a main.js: Reescritura completa de handleDialogMenu.
// En main.js se usaba currentTarget.localName === "a" para decidir si abrir
// o cerrar el diálogo, mezclando stopPropagation() y con código de debug comentado.
// Ahora la lógica es más clara y está separada en dos bloques:
//   1) Si el click viene del icono del menú → abrir el diálogo (return temprano).
//   2) Si el click es sobre un enlace → navegar y cerrar el diálogo.
// Se usa event.target.closest("a") en vez de comprobar localName,
// lo que es más robusto: funciona aunque el click sea en un elemento hijo del <a>.
const handleDialogMenu = (event) => {
    const menuDialogElement = document.querySelector("#menu-dialog");

    // Abrir el diálogo al hacer clic en el icono del menú
    if (event.currentTarget === document.querySelector("#menu-icon")) {
        event.preventDefault();
        menuDialogElement.showModal();
        return;
    }

    // Navegar al hacer clic en un enlace dentro del diálogo
    const link = event.target.closest("a");
    if (link) {
        event.preventDefault();
        navigate(link.href);
        menuDialogElement.close();
    }
};

export function main() {
    console.log("Loaded main");
    window.addEventListener("popstate", (event) => {
        console.log(location);
        navigate(location.pathname);
    });
    // Theme
    const toggleElement = document.querySelector("#theme-toggle");
    toggleElement.addEventListener("change", handleChange);

    // Menu (Navegación)

    const menuIconElement = document.querySelector("#menu-icon");
    const menuDialogElement = document.querySelector("#menu-dialog menu");

    menuIconElement.addEventListener("click", handleDialogMenu);
    menuDialogElement.addEventListener("click", handleDialogMenu);

    // CAMBIO 3 respecto a main.js: Se elimina el listener en document.body.
    // En main.js existía: document.body.addEventListener("click", handleDialogMenu);
    // Esto hacía que CUALQUIER click en el body ejecutara la lógica del diálogo,
    // provocando efectos secundarios no deseados (por ejemplo, intentar navegar
    // al hacer click en cualquier parte de la página).
    // Al eliminarlo, los eventos solo se disparan desde el icono y el menú del diálogo.
}
