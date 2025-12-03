const btnConsultPokemon = document.getElementById('consultPokemon');
const infoPokemon = document.getElementById('infoPokemon');

//Funcion para rellenar el Option del Select con los nombres de los poekemones desde la API
async function loadNamesPoke () {
    try {
        //Pido los nombres desde la api y lo guardo en una variable, unos 20
        const url = "https://pokeapi.co/api/v2/pokemon?limit=100";//con limit lo que hago es solo traer 20 pokemones
        //const url = "https://pokeapi.co/api/v2/pokemon/";//con limit lo que hago es solo traer 20 pokemones
        const infoUrl = await fetch(url);
        const namesPoke = await infoUrl.json();

        //Obtengo los nombre de los pokemones
        const lista = namesPoke.results;

        //Ordeno alfabeticamente
        /*
        lista.sort((a, b) => {
            if (a.name < b.name) return -1;
            if (a.name > b.name) return 1;
            return 0;
        });
        */
       //Otra forma de ordenar alfabeticamente
       lista.sort((a, b) => a.name.localeCompare(b.name));
        
        console.log(lista); //Debug

        //Select de mi html
        const select = document.getElementById('selPok');

        //Relleno el option de select
        lista.forEach(poke => {
            const opcion = document.createElement("option");
            opcion.value = poke.name;//Name es como se llama en la Api
            opcion.textContent = poke.name.toUpperCase();
            select.appendChild(opcion);
        })
    } catch (error) {
        console.error("Error al cargar la lista")
    }
    
};

loadNamesPoke();//Llamo a funcion para mostrar los nombres de los pokemones


//Funcion para mostrar los detalles del pokemon seleccionado
async function showPoke() {
    
        const nombrePoke = document.getElementById('selPok').value;
        const nomUrl = `https://pokeapi.co/api/v2/pokemon/${nombrePoke}`;
    try {
        const resulUrl = await fetch(nomUrl);
        const datosUrl = await resulUrl.json();

        console.log(datosUrl);

        infoPokemon.innerHTML = `
                    <h2>${datosUrl.name.toUpperCase()}</h2>
                    <img src="${datosUrl.sprites.other.dream_world.front_default}" alt="${datosUrl.name}">
                    <p><strong>Altura:</strong> ${datosUrl.height}</p>
                    <p><strong>Peso:</strong> ${datosUrl.weight}</p>
                    <p><strong>Habilidades:</strong> 
                        ${datosUrl.abilities.map(a => a.ability.name).join(", ")}
                    </p>
                `;

    } catch (error) {
        console.error("Error al mostrar detalles del Pokemon", error);
        infoPokemon.innerHTML = "<p>No se pudo mostrar el pokemon</p>";
    }
}

btnConsultPokemon.addEventListener('click', showPoke)


