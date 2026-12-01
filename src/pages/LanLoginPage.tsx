import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Form } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";

const standAddressKey = "soil-stand-address";
const addressError = "Укажите IP-адрес Mac или полный адрес, начинающийся с https://.";

function savedAddress() {
  try {
    return localStorage.getItem(standAddressKey) ?? "";
  } catch {
    return "";
  }
}

function loginUrl(value: string) {
  const address = value.trim();
  const hasScheme = address.includes("://");
  const url = new URL(hasScheme ? address : `https://${address}`);
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error(addressError);
  }
  const authority = address.split(/[/?#]/, 1)[0];
  if (!hasScheme && !/:\d+$/.test(authority)) url.port = "3443";
  return new URL("/users/login", url);
}

export function LanLoginPage() {
  usePageTitle("Вход");
  const [searchParams] = useSearchParams();
  const suggestedAddress = searchParams.get("lan") ?? "";
  return <LanLoginForm key={suggestedAddress} suggestedAddress={suggestedAddress} />;
}

function LanLoginForm({ suggestedAddress }: { suggestedAddress: string }) {
  const [address, setAddress] = useState(() => suggestedAddress || savedAddress());
  const [invalidAddress, setInvalidAddress] = useState(false);

  function openLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let url: URL;
    try {
      url = loginUrl(address);
    } catch {
      setInvalidAddress(true);
      return;
    }

    try {
      localStorage.setItem(standAddressKey, url.origin);
    } catch {
      // The sign-in link also works when browser storage is unavailable.
    }
    window.location.assign(url.href);
  }

  return (
    <section className="soil-page soil-addition">
      <h1>Вход</h1>
      <Form className="soil-form soil-form-fields" onSubmit={openLogin}>
        <p className="soil-form-hint mb-0">
          Подключите телефон и Mac к одной сети. Введите адрес Mac, на котором запущено приложение.
        </p>
        <Form.Group controlId="stand-address">
          <Form.Label>Адрес Mac</Form.Label>
          <Form.Control
            value={address}
            onChange={(event) => {
              setAddress(event.target.value);
              setInvalidAddress(false);
            }}
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            placeholder="192.168.1.42"
            isInvalid={invalidAddress}
            aria-invalid={invalidAddress}
            aria-describedby={invalidAddress ? "stand-address-error" : undefined}
            required
          />
          {invalidAddress && (
            <Form.Control.Feedback type="invalid" id="stand-address-error" role="alert">
              {addressError}
            </Form.Control.Feedback>
          )}
        </Form.Group>
        <Button variant="warning" type="submit">Открыть вход</Button>
      </Form>
    </section>
  );
}
