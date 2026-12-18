import { detectDevice } from './device'

const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
  androidPhone: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36',
  androidTablet: 'Mozilla/5.0 (Linux; Android 15; SM-X910) AppleWebKit/537.36 Chrome/130.0 Safari/537.36',
  ipad: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36',
  googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  slack: 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
  whatsapp: 'WhatsApp/2.24.1 A',
}

describe('detectDevice', () => {
  it.each([
    ['iphone', 'mobile'], ['androidPhone', 'mobile'], ['androidTablet', 'tablet'], ['ipad', 'tablet'],
    ['mac', 'desktop'], ['windows', 'desktop'], ['googlebot', 'bot'], ['slack', 'bot'], ['whatsapp', 'bot'],
  ] as const)('%s → %s', (ua, device) => expect(detectDevice(UA[ua])).toBe(device))

  it('sin user-agent lo trata como bot', () => {
    expect(detectDevice(null)).toBe('bot')
  })
})
