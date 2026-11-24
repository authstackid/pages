---
title: Email
description: "Send AuthStack's magic link and passkey code emails over SMTP or Amazon SES, replace the built-in messages, or send them with your own mail service."
---

AuthStack sends two kinds of email, and both go out through the settings of the `magic-link` provider:

- the **sign-in link** of a magic link, and
- the **6-digit code** that proves an address when someone signs up with a passkey.

Without the `magic-link` entry there is no email: magic link is off, and passkeys can be added only by someone already
signed in.

## Settings

```json
"Providers": {
  "magic-link": {
    "FromAddress": "sign-in@example.com",
    "TokenTtlMinutes": 15,
    "Sender": {
      "Type": "smtp",
      "Host": "smtp.example.com",
      "Port": 587,
      "UseStartTls": true,
      "Username": "...",
      "Password": "..."
    }
  }
}
```

| Setting | Default | What it does |
|---|---|---|
| `FromAddress` | none | The sender. Email, and so magic link, is off until it is set |
| `TokenTtlMinutes` | `15` | How long a sign-in link works |
| `SendLimit.MaxSends` | `3` | How many sign-in links one address is sent in a window. See [Limits](#limits) |
| `SendLimit.WindowMinutes` | `10` | How long that window lasts |
| `Sender.Type` | `smtp` | `smtp` or `ses` |

## SMTP

| Setting | Default | What it does |
|---|---|---|
| `Sender.Host` | none | The mail server. Required for `smtp` |
| `Sender.Port` | `587` | The port |
| `Sender.UseStartTls` | `false` | Upgrade the connection with STARTTLS. Use it with port 587 |
| `Sender.Username`, `Sender.Password` | none | Credentials, if the server needs them |
| `Sender.UseSsl` | `false` | Implicit SSL, port 465. **The built-in sender does not support it**: with it set, every email request fails |

The app stops at startup when `Host` is empty. `UseSsl`, alone or with
`UseStartTls`, is refused each time the built-in sender is made, which is
on every request to `/magic-link/send` and `/passkey/register/code`: each
answers `500` with no body, and sends and counts nothing. Leave `UseSsl`
off, and check the sender with a real email before you deploy. For port
465, use your own sender (below).

## Amazon SES

```json
"Sender": { "Type": "ses", "Region": "us-east-1" }
```

`Region` is required, and the app stops at startup without it. Credentials come from the standard AWS chain:
environment variables, the shared credentials file or an instance role. The app has to make them available.

## Your own sender

For any other service, implement `IEmailSender` and register it after `AddAuthStack`:

```csharp
public class PostmarkEmailSender : IEmailSender
{
    public Task SendAsync(EmailMessage message, CancellationToken ct = default)
    {
        // message.To, message.From, message.Subject, message.Html, and message.Text (may be null)
        return Task.CompletedTask;
    }
}

builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-");

builder.Services.AddScoped<IEmailSender, PostmarkEmailSender>();   // after AddAuthStack, so it replaces the built-in
```

AuthStack checks the `Sender` entry at startup, so keep a valid one in configuration (`smtp` with any host will do).
The `IEmailSender` you register last is the one that sends. `Text` is `null` when the message has no plain-text part;
the built-in senders then make one by stripping the HTML.

## When a send fails

A delivery that fails, such as a mail server that refuses the message, is
logged at `Error` level, as `Magic-link email delivery failed` or
`Passkey code email delivery failed`, and the request answers `200` as
for a sent email, so the answer says nothing about the address. The send
still counts against the address's limit. Watch the log for those lines:
nothing else reports them.

A template that throws is different: the request answers `500` with
`server_error`, and nothing is sent.

A locked address gets no email either, and the same `200`, after a wait
as long as a send takes; see [The lock](/docs/backend/hooks/#the-lock).

## Your own messages

The built-in sign-in link email has the subject "Your sign-in link", and the code email "Your code is 123456". To
change either, give AuthStack a template that builds the message.

**Sign-in link.** Pass a function to `UseMagicLinkTemplate`, or a class that implements `IMagicLinkEmailTemplate`:

```csharp
builder.Services.AddAuthStack(builder.Configuration)
    .AddDynamoStores(o => o.TablePrefix = "myapp-")
    .UseMagicLinkTemplate(ctx => Task.FromResult(new MagicLinkEmailContent
    {
        Subject = "Sign in to Example",
        Html    = $"<p><a href=\"{ctx.Link}\">Sign in</a>. The link works for {ctx.ExpiryMinutes} minutes.</p>",
    }));
```

| `MagicLinkTemplateContext` | What it is |
|---|---|
| `Link` | The full sign-in link to put in the message |
| `ExpiryMinutes` | How long it works |
| `RecipientAddress` | Who it is going to |

The result is a `MagicLinkEmailContent` with a `Subject`, an `Html` body and an optional `Text` body. With a class,
register it with `UseMagicLinkTemplate<AppMagicLinkTemplate>()`.

**Passkey code.** Implement `IPasskeyCodeEmailTemplate` and register it in dependency injection after `AddAuthStack`:

```csharp
public class AppPasskeyCodeTemplate : IPasskeyCodeEmailTemplate
{
    public Task<MagicLinkEmailContent> BuildAsync(PasskeyCodeTemplateContext ctx) =>
        Task.FromResult(new MagicLinkEmailContent
        {
            Subject = $"{ctx.Code} is your Example code",
            Html    = $"<p>Your code is <strong>{ctx.Code}</strong>. It expires in {ctx.ExpiryMinutes} minutes.</p>",
        });
}

builder.Services.AddSingleton<IPasskeyCodeEmailTemplate, AppPasskeyCodeTemplate>();
```

`PasskeyCodeTemplateContext` has `Code`, `ExpiryMinutes` and `RecipientAddress`. It returns the same
`MagicLinkEmailContent` type, since the two messages share a shape.

## Limits

Both emails are limited per address, counted whether or not the address has an account, so a refusal says nothing about
who does. A request over the limit answers `429` with `rate_limited`, and sends nothing.

| Email | Setting | Default |
|---|---|---|
| Sign-in link | `magic-link` `SendLimit` | 3 per 10 minutes |
| Passkey code | `passkey` `CodeSendLimit` | 3 per hour |

```json
"Providers": {
  "magic-link": { "SendLimit": { "MaxSends": 3, "WindowMinutes": 10 } },
  "passkey":    { "CodeSendLimit": { "MaxSends": 3, "WindowMinutes": 60 } }
}
```

The window starts at the first send in it, and a value below 1 stops the app from starting.

- **A link cannot be guessed**, so its limit only keeps one address from being flooded with email. Set it to what your
  people need.
- **A code has 6 digits**, so its limit also bounds guessing: each send brings a new code with 5 tries of its own.
  Raise `CodeSendLimit` only knowing that. At the default, a patient attacker gets at most about 0.04% a day against
  one address.
- **AuthStack counts per address only.** A limit per client, which stops one machine trying many addresses, belongs
  in your gateway or middleware, where the client is visible. Put one on the sign-in routes too.
