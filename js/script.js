const pokemons = document.querySelector("#pokemons");
const pagination = document.querySelector("#pagination");
const inputBox = document.getElementById("input-box");
const resultsBox = document.querySelector(".result-box");
const btnMenu = document.getElementById("toggleMenu");
const navLink = document.getElementById("navLinks");

const ITEMS_PER_PAGE = 24;
let currentPage = 1;
let totalPages = 1;
let activeRequestId = 0;
let isSearchActive = false;

btnMenu.addEventListener('click', () => {
    navLink.classList.toggle('active');
})

inputBox.onkeyup = () => {
    let result = [];
    let input = inputBox.value;

    if (input.length) {
        result = pokeNames.filter((keywod) => {
            return keywod.toLowerCase().includes(input.toLowerCase());
        });
    } else if (isSearchActive) {
        fetchPokemons(currentPage, false);
    }

    display(result);

    if (!result.length) {
        resultsBox.innerHTML = '';
    }
}

const colors = {
    fighting: '#ce3f6a',
    psychic: '#f97077',
    poison: '#ab6ac8',
    dragon: '#096dc3',
    ghost: '#5269ab',
    dark: '#595365',
    ground: '#d97746',
    fire: '#fe9c53',
    fairy: '#ec8fe7',
    water: '#4d90d5',
    flying: '#8fa8de',
    normal: '#9098a2',
    rock: '#c6b889',
    electric: '#f4d23b',
    bug: '#90c02c',
    grass: '#63bb5c',
    ice: '#73cebf',
    steel: '#5a8fa1'
};

const mainTypes = Object.keys(colors);

const darkenHex = (hex, factor = 0.24) => {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - factor)));
    const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - factor)));
    const b = Math.max(0, Math.round((num & 255) * (1 - factor)));
    return `rgb(${r}, ${g}, ${b})`;
};

//css dinâmico
const generateDynamicCSS = () => {
    let dynamicCSS = '';

    for (const type in colors) {
        dynamicCSS += `
            .${type} {
                background: linear-gradient(to right top, ${colors[type]}eb, ${colors[type]}a6),
                    url(images/4.svg) no-repeat;
                background-size: auto;
                background-position-x: right;
            }
            .poke-type-${type} {
                background-color: ${darkenHex(colors[type], 0.24)};
            }
        `;
    }

    return dynamicCSS;
};

const dynamicStyles = document.createElement('style');
dynamicStyles.innerHTML = generateDynamicCSS();
document.head.appendChild(dynamicStyles);

function gerarNumeroAleatorio(x) {
    return Math.floor(Math.random() * x) + 1;
}

const getInitialPage = () => {
    const params = new URLSearchParams(window.location.search);
    const parsed = parseInt(params.get('page'), 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
};

const syncPageUrl = (page, pushHistory = false) => {
    const url = new URL(window.location.href);
    if (page <= 1) {
        url.searchParams.delete('page');
    } else {
        url.searchParams.set('page', String(page));
    }

    if (pushHistory) {
        window.history.pushState({ page }, '', url);
    } else {
        window.history.replaceState({ page }, '', url);
    }
};

const getPaginationRange = (current, total) => {
    if (total <= 7) {
        return Array.from({ length: total }, (_, idx) => idx + 1);
    }

    const pages = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) {
        pages.push('...');
    }

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    if (end < total - 1) {
        pages.push('...');
    }

    pages.push(total);
    return pages;
};

const renderPagination = (isLoading = false) => {
    if (!pagination) return;
    pagination.innerHTML = '';

    if (isSearchActive) {
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'pagination-btn pagination-back';
        backBtn.textContent = 'Voltar para a listagem';
        backBtn.addEventListener('click', () => {
            inputBox.value = '';
            resultsBox.innerHTML = '';
            fetchPokemons(currentPage, true, false);
        });
        pagination.appendChild(backBtn);
        return;
    }

    const controls = document.createElement('div');
    controls.className = 'pagination-controls';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'pagination-btn pagination-nav';
    prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i> Anterior';
    prevBtn.disabled = isLoading || currentPage <= 1;
    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            fetchPokemons(currentPage - 1, true, true);
        }
    });
    controls.appendChild(prevBtn);

    const pagesWrapper = document.createElement('div');
    pagesWrapper.className = 'pagination-pages';

    getPaginationRange(currentPage, totalPages).forEach((item) => {
        if (item === '...') {
            const dots = document.createElement('span');
            dots.className = 'pagination-ellipsis';
            dots.textContent = '...';
            pagesWrapper.appendChild(dots);
            return;
        }

        const pageBtn = document.createElement('button');
        pageBtn.type = 'button';
        pageBtn.className = 'pagination-btn pagination-page';
        if (item === currentPage) {
            pageBtn.classList.add('active');
            pageBtn.setAttribute('aria-current', 'page');
        }
        pageBtn.textContent = String(item);
        pageBtn.disabled = isLoading || item === currentPage;
        pageBtn.addEventListener('click', () => {
            if (item !== currentPage) {
                fetchPokemons(item, true, true);
            }
        });
        pagesWrapper.appendChild(pageBtn);
    });

    controls.appendChild(pagesWrapper);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'pagination-btn pagination-nav';
    nextBtn.innerHTML = 'Próxima <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
    nextBtn.disabled = isLoading || currentPage >= totalPages;
    nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
            fetchPokemons(currentPage + 1, true, true);
        }
    });
    controls.appendChild(nextBtn);

    const info = document.createElement('span');
    info.className = 'pagination-info';
    info.textContent = `Página ${currentPage} de ${totalPages}`;

    pagination.appendChild(controls);
    pagination.appendChild(info);
};

//percorrer os pokemns
const fetchPokemons = async (page = 1, scrollTop = false, pushHistory = false) => {
    const requestId = ++activeRequestId;
    isSearchActive = false;
    currentPage = Math.max(1, page);

    pokemons.innerHTML = '<p class="poke-status-message">Carregando Pokémon...</p>';
    renderPagination(true);

    try {
        const offset = (currentPage - 1) * ITEMS_PER_PAGE;
        const listResp = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${ITEMS_PER_PAGE}&offset=${offset}`);
        if (!listResp.ok) {
            throw new Error(`Erro ao listar Pokémon (${listResp.status})`);
        }

        const listData = await listResp.json();
        if (requestId !== activeRequestId) return;

        totalPages = Math.max(1, Math.ceil(listData.count / ITEMS_PER_PAGE));

        if (currentPage > totalPages) {
            fetchPokemons(totalPages, scrollTop, false);
            return;
        }

        syncPageUrl(currentPage, pushHistory);

        const detailedPokemons = await Promise.all(
            listData.results.map(async (item) => {
                const resp = await fetch(item.url);
                if (!resp.ok) {
                    throw new Error(`Erro ao carregar ${item.name}`);
                }
                return resp.json();
            })
        );

        if (requestId !== activeRequestId) return;

        pokemons.innerHTML = '';
        detailedPokemons.forEach((poke) => createPokemonCard(poke, false));
        renderPagination(false);

        if (scrollTop) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } catch (error) {
        if (requestId !== activeRequestId) return;
        console.error('Erro ao buscar Pokémon:', error);
        pokemons.innerHTML = '<p class="poke-status-message">Não foi possível carregar os Pokémon. Tente novamente.</p>';
        renderPagination(false);
    }
}

const goToDetails = async (pokemonId) => {
    // getPokemons(id, true);
    console.log('goToDetails', pokemonId)
    window.location.href = 'details.html?pokedex=' + pokemonId; ""
}

const getPokemons = async (id, crtl) => {
    const url = `https://pokeapi.co/api/v2/pokemon/${id}`;
    const resp = await fetch(url);
    const data = await resp.json();

    if (crtl) { console.log('to local storage', data) }

    !crtl ? createPokemonCard(data, false) : localStorage.setItem('poke-api', JSON.stringify(data));
}

display = (result) => {
    const content = result.map((list) => {
        return `<li onclick=selectedInput(this) value='${list}'>` + list + "</li>";
    });
    resultsBox.innerHTML = "<ul>" + content.join("") + "</ul>";
}

selectedInput = (list) => {
    inputBox.value = list.innerHTML;
    resultsBox.innerHTML = '';
    var value = list.getAttribute('value');
    isSearchActive = true;
    getPokemonsSearch(value.toLowerCase());
}

getPokemonsSearch = async (pokeName) => {
    try {
        const url = `https://pokeapi.co/api/v2/pokemon/${pokeName}`;
        const resp = await fetch(url);
        if (!resp.ok) {
            throw new Error(`Pokémon não encontrado (${resp.status})`);
        }
        const data = await resp.json();
        createPokemonCard(data, true);
    } catch (error) {
        console.error('Erro na busca:', error);
        pokemons.innerHTML = '<p class="poke-status-message">Pokémon não encontrado.</p>';
    } finally {
        renderPagination(false);
    }
}

const createPokemonCard = (poke, ctrl) => {

    if (ctrl) {
        pokemons.innerHTML = '';
    }

    const card = document.createElement('div');
    card.classList.add("poke-card");

    const name = poke.name[0].toUpperCase() + poke.name.slice(1);
    const id = poke.id.toString().padStart(3, "0");

    const pokeTypes = poke.types.map(p => p.type.name);

    const type = mainTypes.find(type => pokeTypes.indexOf(type) > -1) || 'normal';
    const color = colors[type];

    card.classList.add(type);

    const imgSrc = poke.sprites?.other?.home?.front_default
        || poke.sprites?.other?.['official-artwork']?.front_default
        || poke.sprites?.front_default
        || 'images/4.png';

    const typesInnerHTML = pokeTypes.map(type => `
        <li class="poke-type poke-type-${type}"><span class="poke-color-name">${type}</span></li>
    `).join('');

    const pokemnInnerHTML = `
        <div class="w-50 poke-info">
            <div class="poke-data">
                <span>#${id}</span>
                <strong class="poke-name">${name}</strong>
            </div>
            <span class="poke-titles">Tipo:</span>
            <ul class="poke-types">
                 ${typesInnerHTML}
            </ul>

            <div class="text-end mt-2 text-center">
                <a href="details.html?pokedex=${poke.id}" onclick="goToDetails(${poke.id}); return false;" class="poke-fs12 link-light cursor">VER</a>
            </div>
        </div>
        <div class="w-50 poke-img center-image">
            <img class="poke-img" src="${imgSrc}" alt="${name}">
        </div>
    `;

    card.innerHTML = pokemnInnerHTML;
    pokemons.appendChild(card);
}

function redirectToDetails(pokemonId) {
    // Adicione aqui a lógica de redirecionamento para a página de detalhes
    // Por exemplo, você pode usar window.location.href ou outras formas de navegação
    console.log('Redirecionar para detalhes do Pokémon com ID:', pokemonId);
    // window.location.href = 'details.html?pokedex_id=' + pokemonId;
}

window.addEventListener('popstate', () => {
    fetchPokemons(getInitialPage(), false, false);
});

fetchPokemons(getInitialPage(), false, false);