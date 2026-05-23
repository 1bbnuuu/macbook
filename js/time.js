    function updateMacClock() {
    const now = new Date();

    const weekday = now.toLocaleDateString('en-US', {
        weekday: 'short'
    });

    const day = now.getDate();

    const month = now.toLocaleDateString('en-US', {
        month: 'short'
    });

    const time = now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });

    document.getElementById('dock-date').textContent =
        `${weekday} ${day} ${month}`;

    document.getElementById('dock-time').textContent = time;
}

updateMacClock();
setInterval(updateMacClock, 1000);