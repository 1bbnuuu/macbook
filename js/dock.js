const items = [...document.querySelectorAll('.dock-item')];

function resetDock() {
    items.forEach(el => el.classList.remove('active', 'near', 'far'));
}

items.forEach((item, i) => {
    item.addEventListener('mouseenter', () => {
        resetDock();
        item.classList.add('active');

        [
            { idx: i - 1, cls: 'near' },
            { idx: i + 1, cls: 'near' },
            { idx: i - 2, cls: 'far' },
            { idx: i + 2, cls: 'far' },
        ].forEach(({ idx, cls }) => {
            if (idx >= 0 && idx < items.length) items[idx].classList.add(cls);
        });
    });

    item.addEventListener('mouseleave', resetDock);
});