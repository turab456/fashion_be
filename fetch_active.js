fetch('http://localhost:5001/api/v1/marketing/campaigns/active')
  .then(res => res.json())
  .then(data => console.log(JSON.stringify(data, null, 2)))
  .catch(err => console.error(err));
