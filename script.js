/**
 * FICHIER : main.js
 * DESCRIPTION : Script principal du site 2KA Tech
 * CONTIENT : Initialisation de toutes les fonctionnalités du site
 */

// ============================================================================
// INITIALISATION PRINCIPALE
// ============================================================================

/**
 * Événement déclenché quand le DOM est complètement chargé
 * Initialise toutes les fonctionnalités du site
 */
document.addEventListener('DOMContentLoaded', function() {
    // Initialisation séquentielle de toutes les fonctionnalités
    initMobileMenu();        // Menu mobile (hamburger)
    initPortfolioFilters();  // Filtrage des projets portfolio
    animateCounters();       // Animation des chiffres statistiques
    // Initialisation supplémentaire
    initContactForm();       // Formulaire de contact
    // Effet header au scroll (centralisé)
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (!header) return;

        if (window.scrollY > 50) {
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        }
    });
});

// ============================================================================
// 1. MENU MOBILE - Gestion du menu hamburger
// ============================================================================

/**
 * Initialise le menu mobile (hamburger)
 * Gère l'ouverture/fermeture du menu sur mobile
 */
function initMobileMenu() {
    // Récupération des éléments DOM nécessaires
    const mobileMenuToggle = document.getElementById('mobileMenuToggle'); // Bouton hamburger
    const navMenu = document.getElementById('navMenu'); // Menu de navigation

    // Vérifie que les éléments existent
    if (mobileMenuToggle && navMenu) {
        // 1. Gestion du clic sur le bouton hamburger
        mobileMenuToggle.addEventListener('click', function(event) {
            // Empêche le clic de remonter et déclencher le handler global
            event.stopPropagation();
            // Bascule les classes 'active' pour l'animation
            mobileMenuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Empêche les clics dans le menu de déclencher la fermeture globale
        navMenu.addEventListener('click', function(event) {
            event.stopPropagation();
        });

        // 2. Fermeture du menu en cliquant à l'extérieur
        document.addEventListener('click', function(event) {
            // Si le clic n'est ni sur le bouton ni sur le menu
            if (!mobileMenuToggle.contains(event.target) && !navMenu.contains(event.target)) {
                mobileMenuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });

        // 3. Fermeture du menu après clic sur un lien
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                mobileMenuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}


// ============================================================================
// 2. PORTFOLIO - Filtrage des projets
// ============================================================================

/**
 * Initialise le filtrage des projets portfolio
 * Permet de filtrer par catégorie (web, mobile, etc.)
 */
function initPortfolioFilters() {
    // Boutons de filtre
    const filterBtns = document.querySelectorAll('.filter-btn');
    // Projets à filtrer
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    // Vérification des éléments
    if (filterBtns.length === 0 || portfolioItems.length === 0) return;

    // Événements sur chaque bouton de filtre
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Récupère la catégorie à filtrer
            const filter = this.getAttribute('data-filter');

            // Met à jour l'état actif des boutons
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Filtrage des projets
            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category'); // Catégorie du projet

                // Si "Tous" ou correspondance de catégorie
                if (filter === 'all' || category === filter) {
                    item.style.display = 'block'; // Affiche l'élément
                    // Animation d'apparition
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, 10);
                } else {
                    // Animation de disparition
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px)';
                    // Masque l'élément après l'animation
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// ============================================================================
// 3. ANIMATION DES CHIFFRES - Statistiques animées
// ============================================================================

/**
 * Anime les chiffres statistiques au défilement
 * Fait compter les nombres de 0 à leur valeur finale
 */
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number'); // Éléments à animer
    
    counters.forEach(counter => {
        // Valeur cible et paramètres d'animation
        const target = parseInt(counter.getAttribute('data-count')); // Valeur finale
        const duration = 2000; // Durée de l'animation (2 secondes)
        const step = target / (duration / 16); // Incrément par frame (60fps)
        let current = 0; // Valeur courante
        
        /**
         * Fonction d'animation récursive
         */
        const updateCounter = () => {
            current += step; // Incrémente
            if (current < target) {
                counter.textContent = Math.floor(current); // Affiche la valeur arrondie
                requestAnimationFrame(updateCounter); // Continue l'animation
            } else {
                counter.textContent = target; // Valeur finale
            }
        };
        
        // Déclenchement au scroll avec Intersection Observer
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) { // Si l'élément est visible
                    updateCounter(); // Démarre l'animation
                    observer.unobserve(entry.target); // Arrête d'observer
                }
            });
        }, { threshold: 0.5 }); // Déclenché quand 50% de l'élément est visible
        
        observer.observe(counter); // Démarre l'observation
    });
}

// ============================================================================
// 4. HEADER - Effet au défilement
// ============================================================================

/**
 * Gère l'effet d'ombre du header au défilement
 * (Le listener est ajouté lors de l'initialisation DOMContentLoaded)
 */
// ============================================================================
// 5. FORMULAIRE DE CONTACT - Gestion des messages
// ============================================================================

// Initialisation du formulaire de contact
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        const submitBtn = document.getElementById('submit-btn');
        const loadingElement = document.getElementById('loading');
        const messageContainer = document.getElementById('messageContainer');
        
        // Afficher le spinner et désactiver le bouton
        loadingElement.style.display = 'flex';
        submitBtn.disabled = true;
        
        try {
            const formData = new FormData(this);
            const response = await fetch('submit_form.php', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            // Afficher le message
            if (result.success) {
                messageContainer.className = 'message success';
                messageContainer.textContent = result.message;
                contactForm.reset(); // Réinitialiser le formulaire
            } else {
                messageContainer.className = 'message error';
                messageContainer.textContent = result.message;
            }
            
            messageContainer.style.display = 'block';
            
        } catch (error) {
            messageContainer.className = 'message error';
            messageContainer.textContent = 'Une erreur est survenue. Veuillez réessayer.';
            messageContainer.style.display = 'block';
        } finally {
            // Masquer le spinner et réactiver le bouton
            loadingElement.style.display = 'none';
            submitBtn.disabled = false;
            
            // Masquer le message après 5 secondes
            setTimeout(() => {
                messageContainer.style.display = 'none';
            }, 5000);
        }
    });
}

// ============================================================================
// 6. INITIALISATION - (déjà gérée plus haut)
// ============================================================================