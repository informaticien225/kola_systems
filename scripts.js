// Configuration globale
const CONFIG = {
    FORM_VALIDATION: {
        EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        PHONE_REGEX: /^[\d\s\+\-\.]{6,}$/
    },
    FORMS_URL: 'https://formspree.io/f/mwplbayk' // À remplacer par votre URL Formspree
};

// Éléments DOM
const DOM = {
    hamburger: document.getElementById('hamburger'),
    menuWrapper: document.getElementById('menu-wrapper'),
    floatingBtn: document.getElementById('floatingQuestionBtn'),
    chatForm: document.getElementById('chatForm'),
    chatCloseBtn: document.querySelector('.chat-close'),
    chatFormEl: document.getElementById('chatFormForm'),
    formResponse: document.getElementById('formResponse'),
    imageEquipe: document.getElementById('imageEquipe'),
    menuLinks: document.querySelectorAll('.menu a'),
    navbar: document.querySelector('.navbar'),
    body: document.body
};

// ================ 1. MENU HAMBURGER ================
function initHamburgerMenu() {
    if (!DOM.hamburger || !DOM.menuWrapper) return;
    
    // Ouvrir/fermer le menu
    DOM.hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMenu();
    });
    
    // Fermer le menu en cliquant sur un lien
    DOM.menuLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });
    
    // Fermer avec la touche Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.menuWrapper.classList.contains('active')) {
            closeMenu();
        }
    });
    
    // Fermer en cliquant sur l'overlay
    document.addEventListener('click', (e) => {
        if (DOM.menuWrapper.classList.contains('active') && 
            !DOM.menuWrapper.contains(e.target) && 
            !DOM.hamburger.contains(e.target)) {
            closeMenu();
        }
    });
    
    function toggleMenu() {
        const isActive = !DOM.menuWrapper.classList.contains('active');
        
        if (isActive) {
            // Ouvrir le menu
            DOM.menuWrapper.classList.add('active');
            DOM.hamburger.classList.add('active');
            DOM.body.classList.add('menu-open');
            DOM.hamburger.setAttribute('aria-expanded', 'true');
            DOM.hamburger.setAttribute('title', 'Fermer le menu');
        } else {
            // Fermer le menu
            DOM.menuWrapper.classList.remove('active');
            DOM.hamburger.classList.remove('active');
            DOM.body.classList.remove('menu-open');
            DOM.hamburger.setAttribute('aria-expanded', 'false');
            DOM.hamburger.setAttribute('title', 'Ouvrir le menu');
        }
    }
    
    function closeMenu() {
        DOM.menuWrapper.classList.remove('active');
        DOM.hamburger.classList.remove('active');
        DOM.body.classList.remove('menu-open');
        DOM.hamburger.setAttribute('aria-expanded', 'false');
        DOM.hamburger.setAttribute('title', 'Ouvrir le menu');
    }
}
// ================ 2. NAVBAR SCROLL EFFECT ================
/*
function initNavbarScroll() {
    if (!DOM.navbar) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            DOM.navbar.classList.add('scrolled');
        } else {
            DOM.navbar.classList.remove('scrolled');
        }
    });
}
*/

// ================ 3. CHANGEMENT D'IMAGE ================
function changerImage(src) {
    if (DOM.imageEquipe && src) {
        DOM.imageEquipe.src = src;
        // Animation de fade
        DOM.imageEquipe.style.opacity = '0';
        setTimeout(() => {
            DOM.imageEquipe.style.opacity = '1';
        }, 50);
    }
}

// ================ 4. FORMULAIRE FLOTTANT ================
class FloatingFormManager {
    constructor() {
        this.isOpen = false;
        this.init();
    }
    
    init() {
        if (!DOM.chatForm || !DOM.floatingBtn) return;
        
        this.bindEvents();
        this.setupFormValidation();
        
        // Initialiser le formulaire caché
        DOM.chatForm.style.display = 'none';
        DOM.chatForm.classList.remove('show');
    }
    
    bindEvents() {
        // Ouvrir le formulaire
        DOM.floatingBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.open();
        });
        
        // Fermer avec le bouton X
        if (DOM.chatCloseBtn) {
            DOM.chatCloseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.close();
            });
        }
        
        // Fermer en cliquant en dehors
        document.addEventListener('click', (e) => {
            if (this.isOpen && 
                !DOM.chatForm.contains(e.target) && 
                e.target !== DOM.floatingBtn) {
                this.close();
            }
        });
        
        // Fermer avec Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }
    
    setupFormValidation() {
        if (!DOM.chatFormEl) return;
        
        DOM.chatFormEl.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleSubmit();
        });
    }
    
    open() {
        DOM.chatForm.style.display = 'block';
        setTimeout(() => DOM.chatForm.classList.add('show'), 10);
        DOM.chatForm.setAttribute('aria-hidden', 'false');
        this.isOpen = true;
        DOM.floatingBtn.setAttribute('aria-expanded', 'true');
        
        // Focus sur le premier champ
        const firstInput = DOM.chatForm.querySelector('input[name="nom"]');
        if (firstInput) setTimeout(() => firstInput.focus(), 100);
    }
    
    close() {
        DOM.chatForm.classList.remove('show');
        setTimeout(() => {
            DOM.chatForm.style.display = 'none';
        }, 300);
        DOM.chatForm.setAttribute('aria-hidden', 'true');
        this.isOpen = false;
        DOM.floatingBtn.setAttribute('aria-expanded', 'false');
        DOM.floatingBtn.focus();
        
        // Reset du formulaire
        if (DOM.chatFormEl) {
            DOM.chatFormEl.reset();
            this.clearMessages();
        }
    }
    
    clearMessages() {
        if (DOM.formResponse) {
            DOM.formResponse.textContent = '';
            DOM.formResponse.className = 'mt-2 small text-center';
        }
    }
    
    async handleSubmit() {
        const formData = {
            nom: DOM.chatFormEl.nom.value.trim(),
            telephone: DOM.chatFormEl.telephone.value.trim(),
            email: DOM.chatFormEl.email.value.trim(),
            message: DOM.chatFormEl.message.value.trim()
        };
        
        if (!this.validateForm(formData)) return;
        
        const submitBtn = DOM.chatFormEl.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Désactiver le bouton
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi...';
        this.clearMessages();
        
        try {
            // Simuler un envoi (remplacez par votre vrai endpoint)
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Si vous avez un vrai endpoint Formspree :
            /*
            const response = await fetch(CONFIG.FORMS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nom: formData.nom,
                    telephone: formData.telephone,
                    email: formData.email,
                    message: formData.message,
                    date: new Date().toLocaleString('fr-FR'),
                    source: 'Formulaire flottant - Site 3i Domotique'
                })
            });
            
            if (!response.ok) throw new Error('Erreur serveur');
            */
            
            this.showSuccess('✅ Message envoyé avec succès ! Nous vous répondrons rapidement.');
            DOM.chatFormEl.reset();
            
            // Fermer après 3 secondes
            setTimeout(() => this.close(), 3000);
            
        } catch (error) {
            console.error('Erreur:', error);
            this.showError('❌ Une erreur est survenue. Veuillez réessayer ou nous contacter directement.');
        } finally {
            // Réactiver le bouton
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }
    
    validateForm(data) {
        if (!data.nom || !data.telephone || !data.email || !data.message) {
            this.showError('Veuillez remplir tous les champs obligatoires.');
            return false;
        }
        
        if (!CONFIG.FORM_VALIDATION.EMAIL_REGEX.test(data.email)) {
            this.showError('Adresse email invalide.');
            return false;
        }
        
        if (!CONFIG.FORM_VALIDATION.PHONE_REGEX.test(data.telephone)) {
            this.showError('Numéro de téléphone invalide.');
            return false;
        }
        
        return true;
    }
    
    showError(message) {
        if (DOM.formResponse) {
            DOM.formResponse.style.color = '#dc3545';
            DOM.formResponse.textContent = message;
        }
    }
    
    showSuccess(message) {
        if (DOM.formResponse) {
            DOM.formResponse.style.color = '#28a745';
            DOM.formResponse.textContent = message;
        }
    }
}

// ================ 5. DÉFILEMENT FLUIDE ================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ================ 6. MARQUEE ANIMATION ================
function initMarquee() {
    const track = document.querySelector('.logos-track');
    if (!track) return;
    
    // Dupliquer le contenu pour un défilement infini
    
    
    // Ajuster la vitesse selon la largeur
    const updateSpeed = () => {
        const width = track.scrollWidth / 2;
        if (width > 0) {
            track.style.animation = `defilement ${width / 50}s linear infinite`;
            clone.style.animation = `defilement ${width / 50}s linear infinite`;
        }
    };
    
    updateSpeed();
    window.addEventListener('resize', updateSpeed);
}

// ================ 7. INITIALISATION GLOBALE ================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initialisation du site...');
    
    initHamburgerMenu();
    initNavbarScroll();
    initSmoothScroll();
    initMarquee();
    
    // Initialiser le formulaire flottant
    new FloatingFormManager();
    
    // Exposer la fonction changerImage globalement
    window.changerImage = changerImage;
    
    console.log('✅ Scripts initialisés avec succès !');
});

// ================ 8. GESTION DES ERREURS ================
window.addEventListener('error', (e) => {
    console.error('❌ Erreur JavaScript:', e.message);
});

// ================ 9. PERFORMANCE ================
// Débounce pour les événements de scroll
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Optimiser le scroll
window.addEventListener('scroll', debounce(() => {
    // Scroll effect déjà géré dans initNavbarScroll
}, 10), { passive: true });