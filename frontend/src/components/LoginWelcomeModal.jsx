import React from "react";
import SignupWelcomeModal from "./SignupWelcomeModal";
import nyanzaImage from "../assets/home/nyanza.jpg";

import { useLanguage } from "../contexts/LanguageContext";
export default function LoginWelcomeModal({
  onMaybeLater = () => {},
  onLogin = () => {},
  onCreateAccount = () => {},
}) {
  const { t } = useLanguage();
  return (
    <SignupWelcomeModal
      onMaybeLater={onMaybeLater}
      onCreateAccount={onLogin}
      onSecondaryAction={onCreateAccount}
      heroImageSrc={nyanzaImage}
      heroImageAlt={t('welcome.heroAlt')}
      heading={t('welcome.loginHeading')}
      description={t('welcome.loginText')}
      primaryLabel={t('welcome.logIn')}
      secondaryLabel={t('welcome.maybeLater')}
      switchPrompt={t('welcome.newHere')}
      switchLabel={t('welcome.createAccount')}
    />
  );
}
