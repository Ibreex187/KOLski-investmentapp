import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Sidebar from './Sidebar';
import { moreSheetGroups, navGroupsFor } from './appNav';

const render = (user, unreadCount = 0) => renderToStaticMarkup(
  <MemoryRouter initialEntries={['/dashboard']}>
    <Sidebar user={user} unreadCount={unreadCount} onLogout={() => {}} />
  </MemoryRouter>,
);

describe('Sidebar', () => {
  it('shows the Admin group to admins', () => {
    const html = render({ name: 'Ada', role: 'admin' });
    expect(html).toContain('>Admin<');
    expect(html).toContain('href="/admin/deposits"');
    expect(html).toContain('href="/admin/users"');
  });

  it('hides the Admin group from other users', () => {
    const html = render({ name: 'Ola', role: 'user' });
    expect(html).not.toContain('>Admin<');
    expect(html).not.toContain('href="/admin');
    expect(render(null)).not.toContain('href="/admin');
  });

  it('keeps every group and marks the current page', () => {
    const html = render({ role: 'user' });
    for (const label of ['Overview', 'Trading', 'Money', 'Activity', 'Account']) expect(html).toContain(`>${label}<`);
    expect(html).toContain('Price alerts');
    expect(html).toContain('>Profile<');
    expect(html).toContain('aria-current="page" href="/dashboard"');
  });

  it('shows the unread count on Notifications', () => {
    expect(render({ role: 'user' }, 3)).toContain('3<span class="visually-hidden"> unread</span>');
    expect(render({ role: 'user' }, 0)).not.toContain(' unread');
  });

  it('puts Admin in the phone More sheet only for admins', () => {
    const labels = (user) => moreSheetGroups(user).map((group) => group.label);
    expect(labels({ role: 'admin' })).toContain('Admin');
    expect(labels({ role: 'user' })).not.toContain('Admin');
    expect(navGroupsFor({ role: 'user' }).map((group) => group.label)).not.toContain('Admin');
  });
});
