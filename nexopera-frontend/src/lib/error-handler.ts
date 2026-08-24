import toast from 'react-hot-toast'

export function setupGlobalErrorHandling() {
  window.addEventListener('unhandledrejection', (event) => {
    toast.error('Ocorreu um erro inesperado. Tente novamente.')
    event.preventDefault()
  })
  window.addEventListener('error', (event) => {
    if (event.error && event.error.message?.includes('ChunkLoadError')) {
      toast.error('Erro ao carregar a aplicação. Atualize a página.')
    }
  })
}
