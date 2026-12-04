(() => {
  const button = document.getElementById('insights-optout')
  const status = document.getElementById('insights-optout-status')
  if (!button || !status) return
  function update() {
    const excluded = localStorage.getItem('hangetsu-insights-optout') === '1'
    button.textContent = excluded ? '恢复这台浏览器的统计' : '排除这台浏览器今后的访问'
    status.textContent = excluded ? '已排除。' : '尚未排除。'
  }
  try { update() } catch { status.textContent = '浏览器阻止了本地存储，无法保存排除设置。' }
  button.addEventListener('click', () => {
    try {
      if (localStorage.getItem('hangetsu-insights-optout') === '1') localStorage.removeItem('hangetsu-insights-optout')
      else localStorage.setItem('hangetsu-insights-optout', '1')
      update()
    } catch { status.textContent = '浏览器阻止了本地存储，无法保存排除设置。' }
  })
})()
