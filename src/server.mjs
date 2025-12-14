import http from 'http';
import querystring from 'querystring';

const PORT = 3000;

const generateHTML = (title, content) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body>
  <h1>${title}</h1>
  <p>${content}</p>
</body>
</html>`;

const PAGES = {
  '/': { title: 'Home', content: 'Welcome to the Home Page' },
  '/about': { title: 'About', content: 'Learn more about us' },
  '/contact': { title: 'Contact', content: 'Get in touch' }
};

const MAX_BODY_SIZE = 1024 * 1024; // 1MB

const server = http.createServer((req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;

    // ---------- GET ----------
    if (req.method === 'GET') {
      if (PAGES[pathname]) {
        const { title, content } = PAGES[pathname];
        sendHTML(res, 200, generateHTML(title, content));
      } else {
        sendHTML(res, 404, generateHTML('Error 404', 'Page Not Found'));
      }
      return;
    }

    // ---------- POST ----------
    if (req.method === 'POST') {
      if (pathname === '/submit') {
        let body = '';

        req.on('data', chunk => {
          body += chunk.toString();
          if (Buffer.byteLength(body) > MAX_BODY_SIZE) {
            sendHTML(res, 413, generateHTML('Error 413', 'Payload Too Large'));
            req.destroy();
          }
        });

        req.on('end', () => {
          try {
            const { name, email } = querystring.parse(body);

            if (!name || !email) {
              sendHTML(res, 400, generateHTML('Error 400', 'Invalid form data'));
              return;
            }

            sendHTML(res, 200, generateHTML(
              'Form Submitted',
              `Name: ${name}<br>Email: ${email}`
            ));
          } catch (error) {
            sendHTML(res, 500, generateHTML('Error 500', 'Server Error'));
          }
        });

        return;
      }

      // POST к несуществующему маршруту
      sendHTML(res, 404, generateHTML('Error 404', 'Endpoint Not Found'));
      return;
    }

    // ---------- Unsupported methods ----------
    sendHTML(res, 405, generateHTML('Error 405', 'Method Not Allowed'));
  } catch (error) {
    sendHTML(res, 500, generateHTML('Error 500', 'Server Error'));
  }
});

// Отправка HTML ответа
function sendHTML(res, statusCode, html) {
  const buffer = Buffer.from(html);
  res.writeHead(statusCode, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': buffer.length,
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(buffer);
}

// Прямой запуск сервера на порту 3000
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Экспорт для тестов
export { server };