// Landing page interactions
document.addEventListener('DOMContentLoaded', function() {
    const columns = document.querySelectorAll('.column');
    const weaponColumn = document.querySelector('.weapon-column');
    const warriorColumn = document.querySelector('.warrior-column');
    const mechaColumn = document.querySelector('.mecha-column');
    
    // Add 3D tilt effect on mouse move for all columns
    columns.forEach(column => {
        column.addEventListener('mousemove', (e) => {
            const rect = column.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            gsap.to(column, {
                rotationX: rotateX,
                rotationY: rotateY,
                transformPerspective: 1000,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        
        column.addEventListener('mouseleave', () => {
            gsap.to(column, {
                rotationX: 0,
                rotationY: 0,
                duration: 0.5,
                ease: "power2.out"
            });
        });
    });
    
    // Column click handlers
    weaponColumn.addEventListener('click', () => {
        gsap.to(weaponColumn, {
            scale: 0.95,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: "power2.inOut",
            onComplete: () => {
                window.location.href = 'model-viewer.html?category=weapons';
            }
        });
    });
    
    warriorColumn.addEventListener('click', () => {
        gsap.to(warriorColumn, {
            scale: 0.95,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: "power2.inOut",
            onComplete: () => {
                window.location.href = 'model-viewer.html?category=warriors';
            }
        });
    });
    
    mechaColumn.addEventListener('click', () => {
        gsap.to(mechaColumn, {
            scale: 0.95,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: "power2.inOut",
            onComplete: () => {
                window.location.href = 'model-viewer.html?category=mecha';
            }
        });
    });
    
    // Initial animation on load
    gsap.from('.column', {
        opacity: 0,
        y: 50,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out"
    });
    
    // Subtle floating animation for all columns
    columns.forEach((column, index) => {
        gsap.to(column.querySelector('.column-content'), {
            y: -5,
            duration: 2 + index * 0.3,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut",
            delay: index * 0.2
        });
    });
});
