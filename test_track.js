fetch('http://localhost:5001/api/v1/marketing/campaigns/track/6a5648b366153b280e94d39e', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Forwarded-For': '81.2.69.142' // UK IP
  },
  body: JSON.stringify({ type: 'click' })
})
  .then(res => res.json())
  .then(console.log)
  .catch(console.error);
