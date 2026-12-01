import { checkFit } from './fit';
import { findModel } from './models';
import { recommendTins } from './recommend';
import { RETAILERS } from './retailers';

const doubleStack = findModel('ninja-double-stack-pro')!.drawer;

describe('checkFit', () => {
  it('fits the owner’s tins in the Ninja Double Stack Pro', () => {
    expect(checkFit({ shape: 'round', diameterCm: 15, depthCm: 7 }, doubleStack).fits).toBe(true);
    expect(checkFit({ shape: 'round', diameterCm: 10, depthCm: 7 }, doubleStack).fits).toBe(true);
    expect(
      checkFit({ shape: 'rectangle', lengthCm: 15, widthCm: 10, depthCm: 10 }, doubleStack).fits,
    ).toBe(true);
  });

  it('leaves about 1cm around the tin', () => {
    // 18cm wide drawer: a 16cm round tin fits, a 17cm one doesn't.
    expect(checkFit({ shape: 'round', diameterCm: 16 }, doubleStack).fits).toBe(true);
    expect(checkFit({ shape: 'round', diameterCm: 17 }, doubleStack).problems).toEqual(['too-wide']);
  });

  it('turns rectangular tins to fit the longer side of the drawer', () => {
    expect(checkFit({ shape: 'rectangle', lengthCm: 19, widthCm: 12 }, doubleStack).fits).toBe(true);
  });

  it('checks the height under the element', () => {
    // 12.5cm high with 2cm headroom allows a 10.5cm deep tin.
    expect(checkFit({ shape: 'round', diameterCm: 15, depthCm: 11 }, doubleStack).problems).toEqual([
      'too-tall',
    ]);
    // The cheesecake needs 3cm above a 7.5cm tin: fits.
    expect(checkFit({ shape: 'round', diameterCm: 15, depthCm: 7.5 }, doubleStack, 3).fits).toBe(true);
  });
});

describe('recommendTins', () => {
  it('recommends the largest tin of each shape for the Double Stack', () => {
    const labels = recommendTins(doubleStack).map((r) => r.standard.label);
    expect(labels).toEqual(['15cm (6in) round', '15cm (6in) square', '1lb loaf tin (about 17 × 10.5cm)']);
  });

  it('links to a search at each UK retailer', () => {
    const [round] = recommendTins(doubleStack);
    expect(round.shopLinks.map((l) => l.retailer)).toEqual([
      'Amazon',
      'John Lewis',
      'Robert Dyas',
      'Lakeland',
      'ProCook',
    ]);
    expect(round.shopLinks[0].url).toBe('https://www.amazon.co.uk/s?k=15cm+round+deep+cake+tin');
  });

  it('recommends nothing for a drawer too small for any standard tin', () => {
    expect(recommendTins({ widthCm: 10, lengthCm: 10, heightCm: 8 })).toEqual([]);
  });
});

describe('retailers', () => {
  it('builds safe search links', () => {
    for (const r of RETAILERS) {
      const url = new URL(r.searchUrl('15cm round & deep'));
      expect(url.protocol).toBe('https:');
      expect(url.search).toContain('%26');
    }
  });
});
