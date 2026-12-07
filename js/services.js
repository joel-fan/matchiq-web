
// MATCHIQ – Services Supabase et publicités
(function () {
  const C = window.MQ_CONFIG || {};
  const S = C.supabase || {};

  let client = null;

  // Connexion à Supabase
  if (
    S.url &&
    S.anonKey &&
    window.supabase &&
    window.supabase.createClient
  ) {
    try {
      client = window.supabase.createClient(
        S.url,
        S.anonKey
      );
    } catch (e) {
      console.error("MATCHIQ Supabase:", e);
    }
  }

  const cloudOn = !!client;

  window.MQ = {
    ads: {
      enabled: false,
      init: async () => false,
      showBanner: async () => false,
      hideBanner: async () => {},
      showInterstitial: async () => false,
      showRewarded: async () => false
    },
    // Service d'envoi des suggestions par e-mail
    email: {
      enabled: true,

      async sendSuggestion(params) {
        if (!window.emailjs) {
          return { error: "Service EmailJS indisponible." };
        }

        try {
          const data = await window.emailjs.send(
            "service-R1HQMBU",
            "template_63pykyo",
            params,
            {
              publicKey: "psRsgYcxkF0nUYpWc"
            }
          );

          return { data, error: null };

        } catch (error) {
          console.error("MATCHIQ EmailJS :", error);
          return { data: null, error };
        }
      }
    },
    cloud: {
      enabled: cloudOn,

      // Inscription par e-mail
      async signUp(email, password, pseudo, country) {
        if (!client) {
          return { error: "Supabase n'est pas configuré." };
        }

        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: pseudo || "Joueur",
              country: country || null
            }
          }
        });

        return { data, error };
      },

      // Connexion par e-mail
      async signIn(email, password) {
        if (!client) {
          return { error: "Supabase n'est pas configuré." };
        }

        const { data, error } =
          await client.auth.signInWithPassword({
            email,
            password
          });

        return { data, error };
      },
      // Envoyer un email de récupération du mot de passe
      async resetPasswordEmail(email) {
        if (!client) {
          return { error: "Supabase n'est pas configuré." };
        }

        const { data, error } =
          await client.auth.resetPasswordForEmail(email, {
            redirectTo: "https://joel-fan.github.io/matchiq-web/"
          });

        return { data, error };
      },
     
      // Définir un nouveau mot de passe
      async updatePassword(newPassword) {
        if (!client) {
          return { error: "Supabase n'est pas configuré." };
        }

        const { data, error } =
          await client.auth.updateUser({
            password: newPassword
          });

        return { data, error };
      },
      // Détecter les événements d'authentification
      onAuthStateChange(callback) {
        if (!client) return null;

        return client.auth.onAuthStateChange(callback);
      },
      // Déconnexion
      async signOut() {
        if (!client) return { error: "Supabase indisponible." };
        return await client.auth.signOut();
      },

      // Récupérer le joueur connecté
      async getUser() {
        if (!client) return null;

        const { data, error } = await client.auth.getUser();
        if (error) return null;

        return data.user;
      },

      // Récupérer son profil
      async getProfile() {
        if (!client) return { data: null, error: "Supabase indisponible." };

        const user = await this.getUser();
        if (!user) return { data: null, error: "Non connecté." };

        return await client
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();
      },

      // Récupérer la progression du joueur
      async getProgress() {
        if (!client) {
          return { data: null, error: "Supabase indisponible." };
        }

        const user = await this.getUser();
        if (!user) {
          return { data: null, error: "Non connecté." };
        }

        return await client
          .from("level_results")
          .select("level, stars, points")
          .eq("user_id", user.id)
          .order("level", { ascending: true });
      },

      // Modifier son profil
      async updateProfile(changes) {
        if (!client) return { error: "Supabase indisponible." };

        const user = await this.getUser();
        if (!user) return { error: "Non connecté." };

        return await client
          .from("profiles")
          .update({
            ...changes,
            updated_at: new Date().toISOString()
          })
          .eq("id", user.id);
      },

      // Lire le classement mondial
      async getLeaderboard(scope) {
        if (!client) return [];

        const { data, error } = await client
          .from("leaderboard_global")
          .select("*")
          .limit(50);

        if (error) {
          console.error("Classement:", error);
          return [];
        }

        return data || [];
      },

      // Les scores seront activés après la création
      // de la fonction serveur anti-triche.
      async submitResult(result) {
  if (!client) return { error: "Supabase non connecté." };

  const { data, error } = await client.rpc(
    "submit_matchiq_result",
    {
     p_level: result.level,
p_moves: result.moves,
p_hints: result.hints
    }
  );

  if (error) {
    console.error("Envoi du résultat :", error);
    return { error: error.message };
  }

  return { data };
},

      // Google sera activé après la configuration
      // des liens Android et du fournisseur Google.
      async signInGoogle() {
        return {
          error: "Connexion Google pas encore configurée."
        };
      }
    }
  };

  console.log(
    "MATCHIQ :",
    cloudOn ? "Supabase prêt" : "Mode hors ligne"
  );
})();
