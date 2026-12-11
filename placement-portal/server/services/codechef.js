
export async function fetchCodechef(username) {
  // Accept either a username or a CodeChef profile URL
  const input = String(username || '').trim();

  const match = input.match(
    /^(?:https?:\/\/(?:www\.)?codechef\.com\/users\/)?([a-zA-Z0-9_]+)\/?$/
  );

  if (!match) {
    throw new Error('Invalid CodeChef username or profile URL');
  }

  const handle = match[1];

  const response = await fetch(
    `https://www.codechef.com/users/${encodeURIComponent(handle)}`,
    {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'text/html'
      },
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {
    throw new Error(
      `CodeChef profile request failed: ${response.status}`
    );
  }

  const html = await response.text();

  // Find the solved-problems section
  const section = html.split(
    'rating-data-section problems-solved'
  )[1]?.split('</section>')[0];

  if (!section) {
    throw new Error('CodeChef solved-problems section not found');
  }

  // Extract the total solved count
  const matchTotal = section.match(
    /Total\s+Problems\s+Solved:\s*(?:<[^>]*>\s*)*([\d,]+)/i
  );

  if (!matchTotal) {
    throw new Error('CodeChef total solved count not found');
  }

  const total = Number(matchTotal[1].replace(/,/g, ''));

  if (!Number.isSafeInteger(total) || total < 0) {
    throw new Error('Invalid CodeChef solved count');
  }

  return { total };
}
