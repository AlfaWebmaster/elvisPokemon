// ===========================
// Elementos del DOM
// ===========================
const btnConsultPokemon = document.getElementById('consultPokemon'); // Botón para ver detalles del pokemon seleccionado en el select
const infoPokemon = document.getElementById('infoPokemon'); // Contenedor donde se mostrarán los datos del pokemon
const inputNombre = document.getElementById('inputNombre'); // Input donde el usuario escribe el nombre del pokemon
const buscarNombre = document.getElementById('buscarNombre'); // Div que contiene el input de búsqueda por nombre
const estado = document.getElementById('busquedaEstado'); // Span donde se mostrará el estado de la búsqueda


// ===========================
// Lista de nombres de pokemones
// ===========================
let listaNombres = []; // Array donde se guardarán los nombres de los pokemones para autocompletado


// ===========================
// Cargar nombres de los pokemones desde la API
// ===========================
async function loadNamesPoke() {
    try {
        // URL de la API, limitamos a 100 pokemones
        const url = "https://pokeapi.co/api/v2/pokemon?limit=100";

        // Fetch para obtener los datos de la API
        const infoUrl = await fetch(url);

        // Convertimos la respuesta a JSON
        const namesPoke = await infoUrl.json();

        // Guardamos solo los nombres en listaNombres para autocompletado
        listaNombres = namesPoke.results.map(p => p.name);

        // Ordenamos los nombres alfabeticamente
        const lista = namesPoke.results.sort((a, b) => a.name.localeCompare(b.name));

        // Obtenemos el select del HTML
        const select = document.getElementById('selPok');

        // Rellenamos el select con opciones
        lista.forEach(poke => {
            const opcion = document.createElement("option");
            opcion.value = poke.name; // Valor interno que usaremos para buscar en la API
            opcion.textContent = poke.name.toUpperCase(); // Nombre que se muestra al usuario
            select.appendChild(opcion); // Lo agregamos al select
        });

    } catch (error) {
        console.error("Error al cargar la lista de pokemones", error);
    }
}

// Llamamos a la función para cargar los nombres apenas se carga la página
loadNamesPoke();


// ===========================
// Crear div para mostrar sugerencias de autocompletado
// ===========================
const sugerencias = document.createElement('div'); // Creamos un div nuevo
sugerencias.id = "sugerencias"; 
sugerencias.style.position = "absolute"; // Lo posicionamos sobre otros elementos
sugerencias.style.background = "#fff"; // Fondo blanco
sugerencias.style.border = "1px solid #2a75bb"; // Borde azul
sugerencias.style.width = inputNombre.offsetWidth + "px"; // Mismo ancho que el input
sugerencias.style.maxHeight = "150px"; // Máximo alto
sugerencias.style.overflowY = "auto"; // Scroll vertical si hay muchas opciones
sugerencias.style.zIndex = "1000"; // Encima de otros elementos
buscarNombre.appendChild(sugerencias); // Lo agregamos al div del input

// ===========================
// Mostrar/ocultar input de búsqueda por toggle
// ===========================
const btnConsultNombre = document.getElementById('consulXNombre');

btnConsultNombre.addEventListener('click', () => {
    buscarNombre.classList.toggle('visible'); // Alterna la clase .visible (CSS hace animación)
    if (buscarNombre.classList.contains('visible')) {
        inputNombre.focus(); // Pone el cursor en el input cuando aparece
    }
});


// ===========================
// Renderizar datos de un pokemon
// ===========================
function renderPoke(datosUrl) {
    infoPokemon.innerHTML = `
        <h2 id="pokeName">${datosUrl.name.toUpperCase()}</h2>
        <img src="${datosUrl.sprites.other.dream_world.front_default}" alt="${datosUrl.name}">
        <table class="pokeTabla">
            <tr>
                <th>Altura</th>
                <td>${datosUrl.height}</td>
            </tr>
            <tr>
                <th>Peso</th>
                <td>${datosUrl.weight}</td>
            </tr>
            <tr>
                <th>Habilidades</th>
                <td>${datosUrl.abilities.map(a => a.ability.name).join(", ")}</td>
            </tr>
        </table>
    `;
}


// ===========================
// Mostrar pokemon seleccionado desde el select
// ===========================
async function showPoke() {
    const nombrePoke = document.getElementById('selPok').value;
    try {
        const resulUrl = await fetch(`https://pokeapi.co/api/v2/pokemon/${nombrePoke}`);
        const datosUrl = await resulUrl.json();
        renderPoke(datosUrl); // Mostramos los datos usando la función anterior
    } catch (error) {
        console.error("Error al mostrar detalles del Pokemon", error);
        infoPokemon.innerHTML = "<p>No se pudo mostrar el pokemon</p>";
    }
}

btnConsultPokemon.addEventListener('click', showPoke); // Cuando clic en botón, se llama a showPoke


// ===========================
// Autocompletado y búsqueda mientras se escribe
// ===========================
inputNombre.addEventListener('input', async () => {
    const valor = inputNombre.value.trim().toLowerCase(); // Texto que escribe el usuario
    sugerencias.innerHTML = ""; // Limpiamos sugerencias previas

    if (valor.length >= 3) {
        // Filtramos los nombres que contengan lo escrito
        const filtrados = listaNombres.filter(name => name.includes(valor));

        // Creamos un div por cada sugerencia
        filtrados.forEach(name => {
            const div = document.createElement('div');
            div.textContent = name.toUpperCase();
            div.style.padding = "5px";
            div.style.cursor = "pointer";

            // Si el usuario hace clic en una sugerencia
            div.addEventListener('click', async () => {
                inputNombre.value = name; // Poner valor en el input
                sugerencias.innerHTML = ""; // Limpiar sugerencias
                estado.textContent = `Seleccionado: ${name.toUpperCase()}`;
                try {
                    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
                    const datos = await res.json();
                    renderPoke(datos); // Mostrar pokemon
                } catch (error) {
                    estado.textContent = "Error mostrando Pokémon";
                    infoPokemon.innerHTML = "";
                }
            });

            sugerencias.appendChild(div); // Agregamos la sugerencia al contenedor
        });
    }

    // Si tiene 2 letras pero menos de 3, solo mostramos mensaje
    if (valor.length >= 2 && valor.length < 3) {
        estado.textContent = "Escribe al menos 3 letras para sugerencias...";
        infoPokemon.innerHTML = "";
    }
});

