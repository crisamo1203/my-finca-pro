<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- User management goes through server functions in src/lib/usuarios.functions.ts using the service-role client after an admin check; why: keys never reach the browser.
- No role is auto-assigned on signup except the owner email trigger (admin); public signup is disabled at auth level; why: closed app.
