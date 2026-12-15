export const metadata = { title: 'Login - DIGITAL-ENGINEERING | PT. Majuperkasa Indonesia' };

export default function AuthLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/assets/vendor/inter/inter.css" />
        <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css" />
        <link rel="stylesheet" href="/assets/css/login.css?v=20261216c" />
        <link rel="preload" as="image" href="/assets/img/login/pabrik-axel.jpg" />
        <script dangerouslySetInnerHTML={{ __html: "try{if(window.top!==window.self)window.top.location.href=location.href}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
