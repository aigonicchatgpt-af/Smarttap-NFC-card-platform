import {
  type ChangeEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  getMyProfile,
  updateProfile,
  type Profile as BackendProfile,
} from "../../services/api/profileApi";

import "./ProfilePage.css";

type ProfileData = {
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  location: string;
  jobTitle: string;
  company: string;
  bio: string;
  website: string;
  linkedin: string;
  github: string;
  instagram: string;
  skills: string[];
  avatar: string;
};

const STORAGE_KEY = "smarttap-profile-zero-risk-v1";

const DEFAULT_PROFILE: ProfileData = {
  fullName: "Arun N.",
  email: "admin@aigonicai.com",
  phone: "+91 83007 91899",
  whatsapp: "+91 83007 91899",
  location: "Tamil Nadu, India",
  jobTitle: "Founder & Workspace Admin",
  company: "AiGONIC Innovations Pvt. Ltd.",
  bio:
    "AI entrepreneur, product builder and digital transformation leader creating intelligent products that help people and businesses grow smarter.",
  website: "https://www.aigonicai.com",
  linkedin: "https://www.linkedin.com",
  github: "https://github.com",
  instagram: "https://www.instagram.com/aigonicai",
  skills: [
    "Artificial Intelligence",
    "Product Strategy",
    "Business Leadership",
    "Automation",
  ],
  avatar: "",
};

function mapBackendProfile(
  backendProfile: BackendProfile,
  fallback: ProfileData,
): ProfileData {
  return {
    ...fallback,
    fullName:
      backendProfile.full_name?.trim() ||
      fallback.fullName,
    email:
      backendProfile.email?.trim() ||
      fallback.email,
    phone:
      backendProfile.phone?.trim() ||
      fallback.phone,
    whatsapp:
      backendProfile.whatsapp?.trim() ||
      backendProfile.phone?.trim() ||
      fallback.whatsapp,
    location:
      backendProfile.address?.trim() ||
      fallback.location,
    jobTitle:
      backendProfile.designation?.trim() ||
      fallback.jobTitle,
    bio:
      backendProfile.bio?.trim() ||
      fallback.bio,
    website:
      backendProfile.website?.trim() ||
      fallback.website,
    linkedin:
      backendProfile.linkedin?.trim() ||
      fallback.linkedin,
    github:
      backendProfile.github?.trim() ||
      fallback.github,
    instagram:
      backendProfile.instagram?.trim() ||
      fallback.instagram,
    avatar:
      backendProfile.profile_image?.trim() ||
      fallback.avatar,
  };
}

function loadProfile(): ProfileData {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return DEFAULT_PROFILE;
    }

    return {
      ...DEFAULT_PROFILE,
      ...(JSON.parse(saved) as Partial<ProfileData>),
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function persistProfile(profile: ProfileData): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(profile),
    );
  } catch {
    // Local storage can be unavailable in private or restricted contexts.
  }
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function openLink(url: string): void {
  if (!url.trim()) {
    window.alert("This link is not added yet.");
    return;
  }

  window.open(
    url,
    "_blank",
    "noopener,noreferrer",
  );
}

export function ProfilePage() {
  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] =
    useState<ProfileData>(DEFAULT_PROFILE);

  const [draft, setDraft] =
    useState<ProfileData>(DEFAULT_PROFILE);

  const [isEditing, setIsEditing] =
    useState(false);

  const [isLoadingProfile, setIsLoadingProfile] =
    useState(true);

  const [isSavingProfile, setIsSavingProfile] =
    useState(false);

  const [skillInput, setSkillInput] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    const loadBackendProfile = async () => {
      const stored = loadProfile();

      try {
        const backendProfile =
          await getMyProfile();

        if (cancelled) {
          return;
        }

        if (backendProfile) {
          const mapped =
            mapBackendProfile(
              backendProfile,
              stored,
            );

          setProfile(mapped);
          setDraft(mapped);
          persistProfile(mapped);
        } else {
          setProfile(stored);
          setDraft(stored);
        }
      } catch (error) {
        console.error(
          "Unable to load backend profile:",
          error,
        );

        if (!cancelled) {
          setProfile(stored);
          setDraft(stored);
          window.alert(
            error instanceof Error
              ? error.message
              : "Unable to load profile.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingProfile(false);
        }
      }
    };

    void loadBackendProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const completion = useMemo(() => {
    const values = [
      profile.fullName,
      profile.email,
      profile.phone,
      profile.whatsapp,
      profile.location,
      profile.jobTitle,
      profile.company,
      profile.bio,
      profile.website,
      profile.linkedin,
      profile.github,
      profile.instagram,
      profile.avatar,
    ];

    return Math.round(
      (values.filter(Boolean).length /
        values.length) *
        100,
    );
  }, [profile]);

  const updateDraft = (
    key: keyof ProfileData,
    value: string | string[],
  ): void => {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const saveChanges = async (): Promise<void> => {
    if (!draft.fullName.trim()) {
      window.alert("Full name is required.");
      return;
    }

    if (!draft.email.trim()) {
      window.alert("Email is required.");
      return;
    }

    setIsSavingProfile(true);

    try {
      const updated = await updateProfile({
        full_name: draft.fullName.trim(),
        designation:
          draft.jobTitle.trim() || null,
        bio:
          draft.bio.trim() || null,
        phone:
          draft.phone.trim() || null,
        email:
          draft.email.trim() || null,
        website:
          draft.website.trim() || null,
        address:
          draft.location.trim() || null,
        profile_image:
          draft.avatar || null,
        whatsapp:
          draft.whatsapp.trim() || null,
        linkedin:
          draft.linkedin.trim() || null,
        github:
          draft.github.trim() || null,
        instagram:
          draft.instagram.trim() || null,
      });

      const mapped =
        mapBackendProfile(
          updated,
          draft,
        );

      setProfile(mapped);
      setDraft(mapped);
      persistProfile(mapped);
      setIsEditing(false);

      window.alert(
        "Profile saved successfully.",
      );
    } catch (error) {
      console.error(
        "Unable to save profile:",
        error,
      );

      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to save profile.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const cancelChanges = (): void => {
    setDraft(profile);
    setIsEditing(false);
  };

  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      window.alert("Please choose an image file.");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      window.alert("Image must be below 3 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const next = {
        ...profile,
        avatar: String(reader.result),
      };

      setProfile(next);
      setDraft(next);
      persistProfile(next);
    };

    reader.readAsDataURL(file);
  };

  const copyValue = async (
    value: string,
    label: string,
  ): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      window.alert(`${label} copied.`);
    } catch {
      window.alert(
        `Copy failed. ${label}: ${value}`,
      );
    }
  };

  const addSkill = (): void => {
    const value = skillInput.trim();

    if (!value) {
      return;
    }

    if (
      draft.skills.some(
        (skill) =>
          skill.toLowerCase() ===
          value.toLowerCase(),
      )
    ) {
      window.alert("Skill already added.");
      return;
    }

    setDraft((current) => ({
      ...current,
      skills: [...current.skills, value],
    }));

    setSkillInput("");
  };

  const removeSkill = (
    skill: string,
  ): void => {
    setDraft((current) => ({
      ...current,
      skills: current.skills.filter(
        (item) => item !== skill,
      ),
    }));
  };

  const resetProfile = (): void => {
    const shouldReset =
      window.confirm(
        "Reset the profile to default data?",
      );

    if (!shouldReset) {
      return;
    }

    setProfile(DEFAULT_PROFILE);
    setDraft(DEFAULT_PROFILE);
    persistProfile(DEFAULT_PROFILE);
    setIsEditing(false);
  };

  const exportProfile = (): void => {
    const file = new Blob(
      [JSON.stringify(profile, null, 2)],
      {
        type:
          "application/json;charset=utf-8",
      },
    );

    const url =
      URL.createObjectURL(file);

    const anchor =
      document.createElement("a");

    anchor.href = url;
    anchor.download =
      "smarttap-profile.json";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  const contactCards = [
    {
      icon: "📞",
      label: "Call",
      value: profile.phone,
      className: "green",
      action: () => {
        window.location.href =
          `tel:${profile.phone.replace(/[^\d+]/g, "")}`;
      },
    },
    {
      icon: "💬",
      label: "WhatsApp",
      value: profile.whatsapp,
      className: "whatsapp",
      action: () =>
        openLink(
          `https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`,
        ),
    },
    {
      icon: "✉️",
      label: "Email",
      value: profile.email,
      className: "blue",
      action: () => {
        window.location.href =
          `mailto:${profile.email}`;
      },
    },
    {
      icon: "in",
      label: "LinkedIn",
      value: profile.linkedin,
      className: "linkedin",
      action: () =>
        openLink(profile.linkedin),
    },
    {
      icon: "⌘",
      label: "GitHub",
      value: profile.github,
      className: "github",
      action: () =>
        openLink(profile.github),
    },
    {
      icon: "🌐",
      label: "Website",
      value: profile.website,
      className: "purple",
      action: () =>
        openLink(profile.website),
    },
  ];

  const displayed =
    isEditing ? draft : profile;

  return (
    <div className="profile-page">
      {isLoadingProfile && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px 16px",
            borderRadius: "14px",
            background: "rgba(108, 59, 255, 0.08)",
            color: "#4A1DBE",
            fontWeight: 800,
          }}
        >
          Loading your SmartTap profile...
        </div>
      )}
      <section className="profile-hero">
        <div className="profile-hero__pattern" />

        <div className="profile-avatar-area">
          <div className="profile-avatar">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.fullName}
              />
            ) : (
              <span>
                {getInitials(
                  profile.fullName,
                )}
              </span>
            )}

            <i>✓</i>
          </div>

          <button
            type="button"
            onClick={() =>
              fileInputRef.current?.click()
            }
          >
            📷 Change photo
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageUpload}
          />
        </div>

        <div className="profile-hero__copy">
          <span className="profile-badge">
            ✨ SmartTap Professional Identity
          </span>

          <h1>
            {profile.fullName}
          </h1>

          <p>
            {profile.jobTitle}
            <b>•</b>
            {profile.company}
          </p>

          <div className="profile-meta">
            <span>
              📍 {profile.location}
            </span>

            <span>
              🛡️ Verified Workspace Admin
            </span>
          </div>
        </div>

        <div className="profile-score">
          <div
            className="profile-score__ring"
            style={{
              background:
                `conic-gradient(#ffffff ${completion * 3.6}deg, rgba(255,255,255,.18) 0deg)`,
            }}
          >
            <span>
              {completion}%
            </span>
          </div>

          <div>
            <small>
              Profile completion
            </small>

            <strong>
              Excellent profile
            </strong>

            <p>
              Your professional identity is
              almost complete.
            </p>
          </div>
        </div>
      </section>

      <section className="profile-toolbar">
        <button
          type="button"
          onClick={() => {
            if (isLoadingProfile) {
              return;
            }

            setDraft(profile);
            setIsEditing(true);
          }}
          disabled={isLoadingProfile}
        >
          {isLoadingProfile
            ? "Loading profile..."
            : "✏️ Edit profile"}
        </button>

        <button
          type="button"
          onClick={exportProfile}
        >
          ⬇️ Export profile
        </button>
      </section>

      <section className="profile-contact-grid">
        {contactCards.map(
          ({
            icon,
            label,
            value,
            className,
            action,
          }) => (
            <article
              key={label}
              className={`profile-contact profile-contact--${className}`}
            >
              <button
                type="button"
                onClick={action}
              >
                <span>
                  {icon}
                </span>

                <div>
                  <small>
                    {label}
                  </small>

                  <strong>
                    {value}
                  </strong>
                </div>

                <b>↗</b>
              </button>

              <button
                type="button"
                className="profile-contact__copy"
                onClick={() =>
                  copyValue(value, label)
                }
              >
                ⧉
              </button>
            </article>
          ),
        )}
      </section>

      <section className="profile-layout">
        <main className="profile-main">
          <section className="profile-panel">
            <header className="profile-panel__header">
              <div>
                <span>
                  👤 Personal Details
                </span>

                <h2>
                  My Profile
                </h2>

                <p>
                  Update your personal,
                  professional and contact
                  information.
                </p>
              </div>

              {isEditing ? (
                <div className="profile-edit-actions">
                  <button
                    type="button"
                    className="profile-cancel"
                    onClick={cancelChanges}
                  >
                    ✕ Cancel
                  </button>

                  <button
                    type="button"
                    className="profile-save"
                    onClick={() => {
                      void saveChanges();
                    }}
                    disabled={isSavingProfile}
                  >
                    {isSavingProfile
                      ? "Saving..."
                      : "✓ Save changes"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="profile-edit"
                  onClick={() => {
                    setDraft(profile);
                    setIsEditing(true);
                  }}
                >
                  ✏️ Edit details
                </button>
              )}
            </header>

            <div className="profile-form-grid">
              {[
                {
                  key: "fullName",
                  label: "Full name",
                  icon: "👤",
                },
                {
                  key: "email",
                  label: "Email address",
                  icon: "✉️",
                },
                {
                  key: "phone",
                  label: "Mobile number",
                  icon: "📞",
                },
                {
                  key: "whatsapp",
                  label: "WhatsApp number",
                  icon: "💬",
                },
                {
                  key: "location",
                  label: "Location",
                  icon: "📍",
                },
                {
                  key: "jobTitle",
                  label: "Job title",
                  icon: "💼",
                },
                {
                  key: "company",
                  label: "Company",
                  icon: "🏢",
                },
                {
                  key: "website",
                  label: "Website",
                  icon: "🌐",
                },
                {
                  key: "linkedin",
                  label: "LinkedIn",
                  icon: "in",
                },
                {
                  key: "github",
                  label: "GitHub",
                  icon: "⌘",
                },
                {
                  key: "instagram",
                  label: "Instagram",
                  icon: "◎",
                },
              ].map(
                ({
                  key,
                  label,
                  icon,
                }) => (
                  <label
                    key={key}
                    className="profile-field"
                  >
                    <span>
                      {icon} {label}
                    </span>

                    <input
                      value={
                        displayed[
                          key as keyof ProfileData
                        ] as string
                      }
                      readOnly={!isEditing}
                      onChange={(event) =>
                        updateDraft(
                          key as keyof ProfileData,
                          event.target.value,
                        )
                      }
                    />
                  </label>
                ),
              )}
            </div>

            <label className="profile-field profile-field--wide">
              <span>
                ✨ Professional bio
              </span>

              <textarea
                value={displayed.bio}
                readOnly={!isEditing}
                onChange={(event) =>
                  updateDraft(
                    "bio",
                    event.target.value,
                  )
                }
              />
            </label>
          </section>

          <section className="profile-panel">
            <header className="profile-panel__header">
              <div>
                <span>
                  🚀 Professional Strengths
                </span>

                <h2>
                  Skills & Expertise
                </h2>

                <p>
                  Add the skills that represent
                  your professional identity.
                </p>
              </div>
            </header>

            <div className="profile-skills">
              {displayed.skills.map(
                (skill) => (
                  <span key={skill}>
                    {skill}

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() =>
                          removeSkill(skill)
                        }
                      >
                        ✕
                      </button>
                    )}
                  </span>
                ),
              )}
            </div>

            {isEditing && (
              <div className="profile-skill-input">
                <input
                  value={skillInput}
                  placeholder="Add a new skill"
                  onChange={(event) =>
                    setSkillInput(
                      event.target.value,
                    )
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter"
                    ) {
                      event.preventDefault();
                      addSkill();
                    }
                  }}
                />

                <button
                  type="button"
                  onClick={addSkill}
                >
                  ＋ Add skill
                </button>
              </div>
            )}
          </section>
        </main>

        <aside className="profile-sidebar">
          <section className="profile-side-card">
            <header>
              <span>
                🛡️
              </span>

              <div>
                <small>
                  Account health
                </small>

                <h3>
                  Secure and verified
                </h3>
              </div>
            </header>

            <div className="profile-health">
              {[
                [
                  "Email verified",
                  "Verified",
                ],
                [
                  "Phone verified",
                  "Verified",
                ],
                [
                  "Workspace role",
                  "Admin",
                ],
                [
                  "Account status",
                  "Active",
                ],
              ].map(
                ([label, value]) => (
                  <article key={label}>
                    <span>
                      ✓
                    </span>

                    <div>
                      <small>
                        {label}
                      </small>

                      <strong>
                        {value}
                      </strong>
                    </div>
                  </article>
                ),
              )}
            </div>
          </section>

          <section className="profile-ai-card">
            <header>
              <span>
                ✨
              </span>

              <div>
                <small>
                  AiGO Profile Insight
                </small>

                <h3>
                  Strong professional identity
                </h3>
              </div>
            </header>

            <p>
              Your contact links, skills and
              business information create a
              trusted SmartTap profile.
            </p>

            <button
              type="button"
              onClick={() =>
                window.alert(
                  "Profile context sent to AiGO.",
                )
              }
            >
              Ask AiGO →
            </button>
          </section>

          <section className="profile-danger-card">
            <header>
              <span>
                ⚠️
              </span>

              <div>
                <small>
                  Danger zone
                </small>

                <h3>
                  Reset local profile
                </h3>
              </div>
            </header>

            <button
              type="button"
              onClick={resetProfile}
            >
               Reset profile data
            </button>
          </section>
        </aside>
      </section>
    </div>
  );
}