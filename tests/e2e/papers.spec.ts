import { expect, test } from '@playwright/test';
import { profile } from '../../src/data/profile';

test.describe('논문(움직임 줄임)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('홈: 논문마다 제목·저자 역할·발표한 곳과 확인할 수 있는 링크가 보인다', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#papers-title')).toContainText('논문');
    const items = page.locator('#papers .paper');
    await expect(items).toHaveCount(profile.papers.length);
    for (const [i, p] of profile.papers.entries()) {
      const item = items.nth(i);
      await expect(item.locator('h3'), p.title).toHaveText(p.title);
      await expect(item, p.title).toContainText(p.authorship);
      await expect(item, p.title).toContainText(p.venue);
      await expect(item, p.title).toContainText(p.summary);
      for (const l of p.links) await expect(item.locator(`a[href="${l.url}"]`), l.url).toBeVisible();
    }
  });
});

test('홈: 논문은 넓은 화면에서 두 단이고 좁은 화면에서 한 단이며, 가로로 넘치지 않는다', async ({ page }) => {
  const columns = () => page.locator('.papers').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  const overflow = () => page.locator('#papers').evaluate((el) => el.scrollWidth - el.clientWidth);
  for (const [width, expected] of [
    [1280, 2],
    [768, 2],
    [390, 1],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await columns(), `${width}px`).toBe(expected);
    expect(await overflow(), `${width}px`).toBeLessThanOrEqual(0);
  }
});

test('인쇄: 논문은 핵심 성과 바로 다음에 나오고, 제목·저자 역할·발표한 곳·링크를 싣는다', async ({ page }) => {
  await page.goto('/print/');
  const headings = (await page.locator('.print h2').allInnerTexts()).map((t) => t.trim());
  expect(headings[1]).toBe('논문');
  const items = page.locator('.print .papers > li');
  await expect(items).toHaveCount(profile.papers.length);
  for (const [i, p] of profile.papers.entries()) {
    const item = items.nth(i);
    await expect(item, p.title).toContainText(p.title);
    await expect(item, p.title).toContainText(`${p.authorship} · ${p.venue}`);
    for (const l of p.links) await expect(item.locator(`a[href="${l.url}"]`), l.url).toHaveText(l.label);
  }
});
