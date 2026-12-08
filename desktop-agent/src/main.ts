window.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (app) {
    app.innerHTML = `
      <div class="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-8">
        <div class="glass-bg rounded-2xl p-8 max-w-md w-full text-center">
          <h1 class="text-3xl font-bold mb-4 gradient-text">Sayali AI</h1>
          <p class="text-gray-400 mb-6">Desktop Agent is running...</p>
          <div id="status" class="text-sm text-primary-400">Initializing...</div>
        </div>
      </div>
    `;
    
    setupAgent().catch(console.error);
  }
});

async function setupAgent() {
  const statusEl = document.getElementById('status');
  if (!statusEl) return;
  
  try {
    const { app } = await import('@tauri-apps/api');
    
    if (typeof app !== 'undefined') {
      statusEl.textContent = 'Connected to Tauri backend';
    }
  } catch (e) {
    statusEl.textContent = 'Running in browser mode (Tauri not available)';
    statusEl.classList.add('text-yellow-400');
  }
}