(function () {
  const grid = document.getElementById('grid');
  const refreshLabel = document.getElementById('last-refresh');
  let openPopover = null;

  async function fetchStatus() {
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      render(data);
      refreshLabel.textContent = 'Last refreshed: ' + new Date().toLocaleTimeString();
    } catch (err) {
      refreshLabel.textContent = 'Refresh failed — retrying…';
    }
  }

  function render(services) {
    grid.innerHTML = '';
    for (const svc of services) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.rag = svc.ragLevel;
      tile.dataset.serviceId = svc.id;

      const healthyCount = svc.sources.filter(s => s.status === 'healthy').length;
      const totalCount = svc.sources.length;
      const problemSources = svc.sources.filter(s => s.status === 'degraded' || s.status === 'outage');

      // Latest timestamp from sources
      const latestTs = svc.sources.reduce((max, s) => Math.max(max, s.timestamp), 0);
      const timeStr = latestTs > 0 ? new Date(latestTs).toLocaleTimeString() : 'N/A';

      // Detail line: show first problem or "All operational"
      let detail = 'All operational';
      if (problemSources.length > 0) {
        detail = problemSources.map(s => `${s.sourceName}: ${s.detail || s.status}`).join(' | ');
      }

      tile.innerHTML = `
        <div class="tile-header">
          <span class="rag-dot"></span>
          <span class="tile-name">${svc.name}</span>
        </div>
        <div class="tile-meta">${healthyCount}/${totalCount} sources healthy &middot; ${timeStr}</div>
        <div class="tile-detail">${detail}</div>
      `;

      tile.addEventListener('click', (e) => {
        e.stopPropagation();
        handleTileClick(tile, svc, problemSources);
      });

      grid.appendChild(tile);
    }
  }

  function handleTileClick(tile, svc, problemSources) {
    closePopover();

    if (svc.ragLevel === 'green' || svc.ragLevel === 'grey') {
      window.open(svc.primaryUrl, '_blank');
      return;
    }

    if (problemSources.length === 1) {
      window.open(problemSources[0].url, '_blank');
      return;
    }

    // Multiple problem sources — show popover
    const popover = document.createElement('div');
    popover.className = 'popover';

    for (const src of problemSources) {
      const link = document.createElement('a');
      link.href = src.url;
      link.target = '_blank';
      link.innerHTML = `<span class="popover-source-status ${src.status}"></span>${src.sourceName}: ${src.detail || src.status}`;
      popover.appendChild(link);
    }

    tile.style.position = 'relative';
    tile.appendChild(popover);
    openPopover = popover;
  }

  function closePopover() {
    if (openPopover) {
      openPopover.remove();
      openPopover = null;
    }
  }

  document.addEventListener('click', closePopover);

  // Initial fetch + auto-refresh every 30s
  fetchStatus();
  setInterval(fetchStatus, 30_000);
})();
