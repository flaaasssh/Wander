const {devices, expect, test} = require('@playwright/test');

test.use({...devices['iPhone SE'], defaultBrowserType: 'chromium'});

test.describe('iPhone-width layout', () => {
  async function expectToFit(element) {
    await expect(element).toBeVisible();
    const bounds = await element.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(375);
  }

  const screens = [
    ['/', 'There is more out there.'],
    ['/discover', 'Collect moments, not just miles.'],
    ['/map', 'The world, recommended.'],
    ['/creators', 'Good places. Great people.'],
    ['/contribute', 'Every place has a story.'],
    ['/mine', 'My Wander.'],
    ['/inbox', 'Discovery Inbox.'],
  ];

  for (const [path, heading] of screens) {
    test(`${path} fits a 375px viewport`, async ({page}) => {
      await page.goto(path);
      await expectToFit(page.getByText(heading, {exact: true}));
      const home = page.getByRole('button', {name: 'WANDER home'});
      const header = home.locator('..');
      await expectToFit(header.getByRole('button', {name: 'Open Discovery Inbox', exact: true}));
      const screen = home.locator('xpath=../../..');
      await expect.poll(() => screen.evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0);
    });
  }

  test('Discover cards and hero actions fit side to side', async ({page}) => {
    await page.goto('/discover');
    for (const name of ['Explore Koh Samui', 'Explore Phuket', 'Open Silver Beach', 'Explore story The art of doing less']) {
      await expectToFit(page.getByRole('button', {name, exact: true}));
    }
    const first = await page.getByRole('button', {name: 'Explore story The art of doing less'}).boundingBox();
    const second = await page.getByRole('button', {name: 'Explore story Into the green'}).boundingBox();
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
  });

  test('map selection and place details fit at 375px', async ({page}) => {
    await page.goto('/map');
    await expectToFit(page.getByLabel('English-first interactive map of Wander recommendations'));
    await page.getByRole('button', {name: 'Select Silver Beach on map'}).click();
    const details = page.getByRole('button', {name: /Explore this place/});
    await expectToFit(details);
    await details.click();
    await expectToFit(page.getByText('The kind of coastline you remember.'));
    await expectToFit(page.getByRole('button', {name: 'Find this place on the map'}));
  });
});
