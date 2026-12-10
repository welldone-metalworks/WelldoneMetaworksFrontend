import "./globals.css";
import LayoutWrapper from "../components/LayoutWrapper";
import Script from "next/script";

export const metadata = {
  metadataBase: new URL("https://welldone-metalworks.in"),

  title: "Metal Fabrication Services in Ahmedabad | Welldone Metalworks",

  description:
    "Welldone Metalworks offers expert metal fabrication services in Ahmedabad.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/*
          Google Consent Mode v2 defaults. Must run before gtag.js loads.
          - EEA, UK and Switzerland: denied until the visitor chooses.
          - Elsewhere: granted (keeps the site's previous measurement behaviour).
          - A stored choice (localStorage "wm_consent_v1", written by the
            consent banner) is applied immediately on every page.
          The regional defaults are a business/legal decision; review them.
        */}
        <Script id="consent-defaults" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied',
              region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'],
              wait_for_update: 500
            });
            gtag('consent', 'default', {
              ad_storage: 'granted',
              ad_user_data: 'granted',
              ad_personalization: 'granted',
              analytics_storage: 'granted'
            });
            try {
              var c = JSON.parse(localStorage.getItem('wm_consent_v1') || 'null');
              if (c && c.v === 1) {
                gtag('consent', 'update', {
                  analytics_storage: c.analytics ? 'granted' : 'denied',
                  ad_storage: c.ads ? 'granted' : 'denied',
                  ad_user_data: c.ads ? 'granted' : 'denied',
                  ad_personalization: c.ads ? 'granted' : 'denied'
                });
              }
            } catch (e) {}
            gtag('set', 'ads_data_redaction', true);
          `}
        </Script>

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-5S7MZ2457H"
          strategy="afterInteractive"
        />

        {/* Google Analytics + Google Ads Google Tag */}
        <Script id="google-tags" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];

            function gtag() {
              dataLayer.push(arguments);
            }

            gtag('js', new Date());

            gtag('config', 'G-5S7MZ2457H');
            gtag('config', 'AW-18385196479');
          `}
        </Script>
      </head>

      <body>
        <LayoutWrapper>{children}</LayoutWrapper>
      </body>
    </html>
  );
}