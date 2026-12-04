
function insertHeader(showSearch = true) {
    const header = document.getElementById('header');

    if (!header) return;

    header.innerHTML = `
        <div class="container navbar-container">

            <div class="left">
                <div class="first_nav">
                    <img src="images/4.png" alt="logo">

                    <h1 class="navbar-title">
                        <span class="bg-color-font">PokePage</span>
                    </h1>
                </div>
            </div>

            <div class="nav-links ${showSearch ? '' : 'no-search'}" id="navLinks">

                ${showSearch ? `
                    <div class="search-box">
                        <div class="row">
                            <input type="text" id="input-box"
                                placeholder="Buscar por pokemons"
                                autocomplete="off">

                            <button type="button" class="poke-button">
                                <i class="fa fa-search"></i>
                            </button>
                        </div>

                        <div class="result-box"></div>
                    </div>
                ` : ''}

                <ul class="link_itens">
                    <li><a href="index.html">Home</a></li>
                    <li><a href="about.html">About</a></li>
                    <li><a href="https://pokepage-iota.vercel.app/" target="_blank">#V.01</a></li>
                    <li><a href="https://pokedex-react-three-jet.vercel.app/" target="_blank">#V.03</a></li>
                </ul>

            </div>

            <div class="icon-menu" id="toggleMenu">
                <i class="fa-solid fa-bars fa-2x"></i>
            </div>

        </div>
    `;

    // Menu responsivo para todas as páginas
    const btnMenu = document.getElementById('toggleMenu');
    const navLink = document.getElementById('navLinks');

    btnMenu.addEventListener('click', () => {
        navLink.classList.toggle('active');
    });
}
