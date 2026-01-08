// Google Identity Services Helper
// Wrapper cho Google Identity Services API

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GoogleIdConfiguration) => void;
          prompt: (callback?: (notification: PromptMomentNotification) => void) => void;
          renderButton: (parent: HTMLElement, options: GsiButtonConfiguration) => void;
          disableAutoSelect: () => void;
          storeCredential: (credentials: { id: string; password: string }) => void;
          cancel: () => void;
          onGoogleLibraryLoad: () => void;
          revoke: (accessToken: string, done: () => void) => void;
        };
      };
    };
  }
}

interface GoogleIdConfiguration {
  client_id: string;
  callback: (response: CredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
  itp_support?: boolean;
  login_uri?: string;
  native_callback?: () => void;
  nonce?: string;
  context?: 'signin' | 'signup' | 'use';
  state_cookie_domain?: string;
  ux_mode?: 'popup' | 'redirect';
  allowed_parent_origin?: string | string[];
  intermediate_iframe_close_callback?: () => void;
}

interface CredentialResponse {
  credential: string; // Google ID Token (JWT)
  select_by: 'auto' | 'user' | 'user_1tap' | 'user_2tap' | 'btn' | 'btn_confirm' | 'brn_add_session' | 'btn_confirm_add_session';
  client_id?: string;
}

interface GsiButtonConfiguration {
  type?: 'standard' | 'icon';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  logo_alignment?: 'left' | 'center';
  width?: string | number;
  locale?: string;
}

interface PromptMomentNotification {
  isDisplayMoment: () => boolean;
  isDisplayed: () => boolean;
  isNotDisplayed: () => boolean;
  getNotDisplayedReason: () => string;
  isSkippedMoment: () => boolean;
  getSkippedReason: () => string;
  isDismissedMoment: () => boolean;
  getDismissedReason: () => string;
  getMomentType: () => string;
}

/**
 * Google Auth Helper
 * Wrapper cho Google Identity Services
 */
export class GoogleAuthHelper {
  private clientId: string;
  private initialized = false;

  constructor(clientId: string) {
    this.clientId = clientId;
  }

  /**
   * Initialize Google Identity Services
   */
  initialize(onCredentialResponse: (response: CredentialResponse) => void): void {
    if (this.initialized) return;

    if (!window.google?.accounts?.id) {
      console.error('Google Identity Services not loaded');
      return;
    }

    window.google.accounts.id.initialize({
      client_id: this.clientId,
      callback: onCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    this.initialized = true;
  }

  /**
   * Render Google Sign-In Button
   */
  renderButton(element: HTMLElement, options?: Partial<GsiButtonConfiguration>): void {
    if (!window.google?.accounts?.id) {
      console.error('Google Identity Services not loaded');
      return;
    }

    const defaultOptions: GsiButtonConfiguration = {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      shape: 'rectangular',
      ...options,
    };

    window.google.accounts.id.renderButton(element, defaultOptions);
  }

  /**
   * Prompt One Tap (automatic sign-in)
   */
  prompt(callback?: (notification: PromptMomentNotification) => void): void {
    if (!window.google?.accounts?.id) {
      console.error('Google Identity Services not loaded');
      return;
    }

    window.google.accounts.id.prompt(callback);
  }

  /**
   * Disable auto-select
   */
  disableAutoSelect(): void {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
  }
}

/**
 * Wait for Google Identity Services to load
 */
export const waitForGoogleAuth = (): Promise<void> => {
  return new Promise((resolve) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }

    window.onGoogleLibraryLoad = () => {
      resolve();
    };

    // Fallback timeout
    setTimeout(() => {
      if (window.google?.accounts?.id) {
        resolve();
      }
    }, 5000);
  });
};

