import {
  Check,
  ChevronLeft,
  Copy,
  FileText,
  History,
  Lightbulb,
  LoaderCircle,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserRound,
  WandSparkles,
  X,
} from "lucide-react";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
  KeyboardEvent,
} from "react";

import toast from "react-hot-toast";

import { SmartButton } from "../../components/ui/SmartButton";

import "./AIAssistantPage.css";

/* =========================================================
   TYPES
========================================================= */

type MessageRole =
  | "user"
  | "assistant";

type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
};

type AiChatResponse = {
  success: boolean;
  answer: string;
  intent?: string;
  timestamp?: string;
};

type ApiError = {
  detail?: string;
  message?: string;
};

/* =========================================================
   API CONFIG
========================================================= */

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

/* =========================================================
   STORAGE
========================================================= */

const CONVERSATIONS_STORAGE_KEY =
  "smarttap.ai.conversations";

const ACTIVE_CHAT_STORAGE_KEY =
  "smarttap.ai.active-chat";

/* =========================================================
   PROMPTS
========================================================= */

const PROMPT_TEMPLATES = [
  {
    id: "crm-summary",
    title: "CRM summary",
    description:
      "See leads, customers and current priorities.",
    prompt:
      "Give me my SmartTap business summary.",
    icon: Sparkles,
  },
  {
    id: "today-focus",
    title: "Today's focus",
    description:
      "Check appointments and overdue follow-ups.",
    prompt:
      "What should I focus on today?",
    icon: MessageCircle,
  },
  {
    id: "lead-summary",
    title: "Analyse my leads",
    description:
      "Review current SmartTap lead status.",
    prompt:
      "How many leads do I have?",
    icon: Lightbulb,
  },
  {
    id: "card-summary",
    title: "SmartTap cards",
    description:
      "Review your active digital cards.",
    prompt:
      "How many SmartTap cards do I have?",
    icon: FileText,
  },
];

/* =========================================================
   HELPERS
========================================================= */

function createId(
  prefix: string,
): string {
  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function readConversations():
Conversation[] {
  try {
    const stored =
      window.localStorage.getItem(
        CONVERSATIONS_STORAGE_KEY,
      );

    if (!stored) {
      return [];
    }

    const parsed: unknown =
      JSON.parse(stored);

    return Array.isArray(parsed)
      ? (parsed as Conversation[])
      : [];
  } catch (error) {
    console.error(
      "Unable to read AI conversations:",
      error,
    );

    return [];
  }
}

function writeConversations(
  conversations: Conversation[],
): void {
  window.localStorage.setItem(
    CONVERSATIONS_STORAGE_KEY,
    JSON.stringify(
      conversations,
    ),
  );
}

function createConversation():
Conversation {
  const now =
    new Date().toISOString();

  return {
    id: createId("chat"),
    title: "New conversation",
    messages: [],
    createdAt: now,
    updatedAt: now,
    isPinned: false,
  };
}

function formatTime(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      hour: "2-digit",
      minute: "2-digit",
    },
  ).format(
    new Date(value),
  );
}

function formatConversationDate(
  value: string,
): string {
  const date =
    new Date(value);

  const today =
    new Date();

  if (
    date.toDateString() ===
    today.toDateString()
  ) {
    return "Today";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
    },
  ).format(date);
}

function createConversationTitle(
  message: string,
): string {
  const cleanMessage =
    message.trim();

  if (
    cleanMessage.length <= 34
  ) {
    return cleanMessage;
  }

  return `${cleanMessage.slice(
    0,
    34,
  )}...`;
}

function getAccessToken():
string | null {
  return (
    localStorage.getItem(
      "access_token",
    ) ||
    localStorage.getItem(
      "smarttap.accessToken",
    )
  );
}

/* =========================================================
   ERROR HELPER
========================================================= */

function getApiErrorMessage(
  data: unknown,
  fallback: string,
): string {
  if (
    !data ||
    typeof data !== "object"
  ) {
    return fallback;
  }

  const errorData =
    data as ApiError;

  if (
    typeof errorData.detail ===
    "string"
  ) {
    return errorData.detail;
  }

  if (
    typeof errorData.message ===
    "string"
  ) {
    return errorData.message;
  }

  return fallback;
}

/* =========================================================
   REAL AIGO BACKEND REQUEST
========================================================= */

async function requestAiAnswer(
  messages: ChatMessage[],
): Promise<string> {
  const lastUserMessage =
    [...messages]
      .reverse()
      .find(
        (message) =>
          message.role ===
          "user",
      );

  if (!lastUserMessage) {
    throw new Error(
      "No user message found.",
    );
  }

  const token =
    getAccessToken();

  if (!token) {
    throw new Error(
      "Login session not found. Please login again.",
    );
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/ai/chat`,
      {
        method: "POST",

        headers: {
          Accept:
            "application/json",

          "Content-Type":
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify({
          message:
            lastUserMessage.content,
        }),
      },
    );
  } catch (error) {
    console.error(
      "AiGO network error:",
      error,
    );

    throw new Error(
      "Unable to connect to AiGO backend.",
    );
  }

  let data:
    | AiChatResponse
    | ApiError;

  try {
    data =
      (await response.json()) as
        | AiChatResponse
        | ApiError;
  } catch {
    throw new Error(
      "AiGO returned an invalid response.",
    );
  }

  if (!response.ok) {
    throw new Error(
      getApiErrorMessage(
        data,
        `AiGO request failed (${response.status}).`,
      ),
    );
  }

  const result =
    data as AiChatResponse;

  if (
    !result.answer?.trim()
  ) {
    throw new Error(
      "AiGO returned an empty answer.",
    );
  }

  return result.answer.trim();
}

/* =========================================================
   COMPONENT
========================================================= */

export function AIAssistantPage() {
  useLayoutEffect(() => {
    const resetScroll = () => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto",
      });

      document.documentElement.scrollTop =
        0;

      document.body.scrollTop =
        0;

      const possibleScrollContainers = [
        ".dashboard-layout__main",
        ".dashboard-layout__content",
        ".dashboard-layout__main-content",
        ".dashboard-content",
        ".page-content",
      ];

      possibleScrollContainers.forEach(
        (selector) => {
          const element =
            document.querySelector<HTMLElement>(
              selector,
            );

          element?.scrollTo({
            top: 0,
            left: 0,
            behavior: "auto",
          });
        },
      );
    };

    resetScroll();

    const frame =
      window.requestAnimationFrame(
        resetScroll,
      );

    return () => {
      window.cancelAnimationFrame(
        frame,
      );
    };
  }, []);

  const messagesContainerRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  const textareaRef =
    useRef<HTMLTextAreaElement | null>(
      null,
    );

  const hasMountedChatRef =
    useRef(false);

  const [
    conversations,
    setConversations,
  ] =
    useState<Conversation[]>([]);

  const [
    activeConversationId,
    setActiveConversationId,
  ] =
    useState<string | null>(
      null,
    );

  const [
    messageInput,
    setMessageInput,
  ] =
    useState("");

  const [
    searchQuery,
    setSearchQuery,
  ] =
    useState("");

  const [
    isSending,
    setIsSending,
  ] =
    useState(false);

  const [
    isSidebarOpen,
    setIsSidebarOpen,
  ] =
    useState(true);

  const [
    copiedMessageId,
    setCopiedMessageId,
  ] =
    useState<string | null>(
      null,
    );

  const activeConversation =
    useMemo(
      () =>
        conversations.find(
          (conversation) =>
            conversation.id ===
            activeConversationId,
        ) ?? null,
      [
        activeConversationId,
        conversations,
      ],
    );

  /* =======================================================
     LOAD CONVERSATIONS
  ======================================================= */

  useEffect(() => {
    const storedConversations =
      readConversations();

    const storedActiveId =
      window.localStorage.getItem(
        ACTIVE_CHAT_STORAGE_KEY,
      );

    if (
      storedConversations.length >
      0
    ) {
      setConversations(
        storedConversations,
      );

      const activeExists =
        storedConversations.some(
          (conversation) =>
            conversation.id ===
            storedActiveId,
        );

      setActiveConversationId(
        activeExists
          ? storedActiveId
          : storedConversations[0]
              .id,
      );

      return;
    }

    const newConversation =
      createConversation();

    setConversations([
      newConversation,
    ]);

    setActiveConversationId(
      newConversation.id,
    );

    writeConversations([
      newConversation,
    ]);
  }, []);

  useEffect(() => {
    if (
      activeConversationId
    ) {
      window.localStorage.setItem(
        ACTIVE_CHAT_STORAGE_KEY,
        activeConversationId,
      );
    }
  }, [
    activeConversationId,
  ]);

  /* =======================================================
     CHAT SCROLL
  ======================================================= */

  useEffect(() => {
    const container =
      messagesContainerRef.current;

    if (!container) {
      return;
    }

    if (
      !hasMountedChatRef.current
    ) {
      hasMountedChatRef.current =
        true;

      container.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto",
      });

      return;
    }

    if (isSending) {
      container.scrollTo({
        top:
          container.scrollHeight,
        left: 0,
        behavior: "smooth",
      });
    }
  }, [
    isSending,
  ]);

  useEffect(() => {
    const container =
      messagesContainerRef.current;

    if (!container) {
      return;
    }

    container.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [
    activeConversationId,
  ]);

  useEffect(() => {
    if (isSending) {
      return;
    }

    const container =
      messagesContainerRef.current;

    if (!container) {
      return;
    }

    const frame =
      window.requestAnimationFrame(
        () => {
          container.scrollTo({
            top:
              container.scrollHeight,
            left: 0,
            behavior: "smooth",
          });
        },
      );

    return () => {
      window.cancelAnimationFrame(
        frame,
      );
    };
  }, [
    isSending,
    activeConversation
      ?.messages.length,
  ]);

  /* =======================================================
     FILTER CONVERSATIONS
  ======================================================= */

  const filteredConversations =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      return [
        ...conversations,
      ]
        .filter(
          (conversation) =>
            !query ||
            conversation.title
              .toLowerCase()
              .includes(query),
        )
        .sort(
          (
            first,
            second,
          ) => {
            if (
              first.isPinned !==
              second.isPinned
            ) {
              return first.isPinned
                ? -1
                : 1;
            }

            return (
              new Date(
                second.updatedAt,
              ).getTime() -
              new Date(
                first.updatedAt,
              ).getTime()
            );
          },
        );
    }, [
      conversations,
      searchQuery,
    ]);

  /* =======================================================
     SAVE CONVERSATIONS
  ======================================================= */

  const persistConversations = (
    nextConversations:
      Conversation[],
  ) => {
    setConversations(
      nextConversations,
    );

    writeConversations(
      nextConversations,
    );
  };

  /* =======================================================
     NEW CHAT
  ======================================================= */

  const handleNewConversation =
    () => {
      const newConversation =
        createConversation();

      const nextConversations = [
        newConversation,
        ...conversations,
      ];

      persistConversations(
        nextConversations,
      );

      setActiveConversationId(
        newConversation.id,
      );

      setMessageInput("");

      textareaRef.current?.focus();
    };

  /* =======================================================
     DELETE CHAT
  ======================================================= */

  const handleDeleteConversation = (
    conversationId: string,
  ) => {
    const conversation =
      conversations.find(
        (item) =>
          item.id ===
          conversationId,
      );

    if (!conversation) {
      return;
    }

    const shouldDelete =
      window.confirm(
        `Delete "${conversation.title}"?`,
      );

    if (!shouldDelete) {
      return;
    }

    const remaining =
      conversations.filter(
        (item) =>
          item.id !==
          conversationId,
      );

    if (
      remaining.length === 0
    ) {
      const newConversation =
        createConversation();

      persistConversations([
        newConversation,
      ]);

      setActiveConversationId(
        newConversation.id,
      );
    } else {
      persistConversations(
        remaining,
      );

      if (
        activeConversationId ===
        conversationId
      ) {
        setActiveConversationId(
          remaining[0].id,
        );
      }
    }

    toast.success(
      "Conversation deleted.",
    );
  };

  /* =======================================================
     PIN
  ======================================================= */

  const handleTogglePin = (
    conversationId: string,
  ) => {
    const nextConversations =
      conversations.map(
        (conversation) =>
          conversation.id ===
          conversationId
            ? {
                ...conversation,
                isPinned:
                  !conversation
                    .isPinned,
              }
            : conversation,
      );

    persistConversations(
      nextConversations,
    );
  };

  /* =======================================================
     CLEAR
  ======================================================= */

  const handleClearConversation =
    () => {
      if (!activeConversation) {
        return;
      }

      const shouldClear =
        window.confirm(
          "Clear all messages in this conversation?",
        );

      if (!shouldClear) {
        return;
      }

      const now =
        new Date().toISOString();

      const nextConversations =
        conversations.map(
          (conversation) =>
            conversation.id ===
            activeConversation.id
              ? {
                  ...conversation,
                  title:
                    "New conversation",
                  messages: [],
                  updatedAt: now,
                }
              : conversation,
        );

      persistConversations(
        nextConversations,
      );

      toast.success(
        "Conversation cleared.",
      );
    };

  /* =======================================================
     COPY
  ======================================================= */

  const handleCopyMessage =
    async (
      message: ChatMessage,
    ) => {
      try {
        await navigator.clipboard.writeText(
          message.content,
        );

        setCopiedMessageId(
          message.id,
        );

        window.setTimeout(
          () => {
            setCopiedMessageId(
              null,
            );
          },
          1600,
        );

        toast.success(
          "Response copied.",
        );
      } catch {
        toast.error(
          "Unable to copy response.",
        );
      }
    };

  /* =======================================================
     SEND MESSAGE
  ======================================================= */

  const sendMessage = async (
    prompt?: string,
  ) => {
    const content =
      (
        prompt ??
        messageInput
      ).trim();

    if (
      !content ||
      isSending ||
      !activeConversation
    ) {
      return;
    }

    const now =
      new Date().toISOString();

    const userMessage:
      ChatMessage = {
      id:
        createId("message"),
      role: "user",
      content,
      createdAt: now,
    };

    const currentConversation =
      activeConversation;

    const updatedConversation:
      Conversation = {
      ...currentConversation,

      title:
        currentConversation
          .messages.length === 0
          ? createConversationTitle(
              content,
            )
          : currentConversation
              .title,

      messages: [
        ...currentConversation
          .messages,
        userMessage,
      ],

      updatedAt: now,
    };

    const withUserMessage =
      conversations.map(
        (conversation) =>
          conversation.id ===
          currentConversation.id
            ? updatedConversation
            : conversation,
      );

    persistConversations(
      withUserMessage,
    );

    setMessageInput("");
    setIsSending(true);

    try {
      const answer =
        await requestAiAnswer(
          updatedConversation
            .messages,
        );

      const assistantMessage:
        ChatMessage = {
        id:
          createId("message"),

        role:
          "assistant",

        content:
          answer,

        createdAt:
          new Date()
            .toISOString(),
      };

      const finalConversations =
        withUserMessage.map(
          (conversation) =>
            conversation.id ===
            currentConversation.id
              ? {
                  ...conversation,

                  messages: [
                    ...conversation
                      .messages,
                    assistantMessage,
                  ],

                  updatedAt:
                    assistantMessage
                      .createdAt,
                }
              : conversation,
        );

      persistConversations(
        finalConversations,
      );
    } catch (error) {
      console.error(
        "AI assistant request failed:",
        error,
      );

      const errorText =
        error instanceof Error
          ? error.message
          : "Unable to connect to AiGO.";

      const errorMessage:
        ChatMessage = {
        id:
          createId("message"),

        role:
          "assistant",

        content:
          `Sorry, I couldn't complete that request.\n\n${errorText}`,

        createdAt:
          new Date()
            .toISOString(),
      };

      const finalConversations =
        withUserMessage.map(
          (conversation) =>
            conversation.id ===
            currentConversation.id
              ? {
                  ...conversation,

                  messages: [
                    ...conversation
                      .messages,
                    errorMessage,
                  ],

                  updatedAt:
                    errorMessage
                      .createdAt,
                }
              : conversation,
        );

      persistConversations(
        finalConversations,
      );

      toast.error(
        errorText,
      );
    } finally {
      setIsSending(false);

      window.setTimeout(
        () => {
          textareaRef.current
            ?.focus();
        },
        0,
      );
    }
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = (
    event:
      FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    void sendMessage();
  };

  const handleTextareaKeyDown = (
    event:
      KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      void sendMessage();
    }
  };

  /* =======================================================
     REGENERATE
  ======================================================= */

  const handleRegenerate =
    async () => {
      if (
        !activeConversation ||
        isSending
      ) {
        return;
      }

      const lastUserMessage =
        [
          ...activeConversation
            .messages,
        ]
          .reverse()
          .find(
            (message) =>
              message.role ===
              "user",
          );

      if (!lastUserMessage) {
        toast.error(
          "There is no message to regenerate.",
        );

        return;
      }

      const cleanedMessages =
        activeConversation.messages
          .filter(
            (
              _message,
              index,
              allMessages,
            ) => {
              const lastAssistantIndex =
                [
                  ...allMessages,
                ]
                  .map(
                    (item) =>
                      item.role,
                  )
                  .lastIndexOf(
                    "assistant",
                  );

              return (
                index !==
                lastAssistantIndex
              );
            },
          );

      const now =
        new Date().toISOString();

      const nextConversations =
        conversations.map(
          (conversation) =>
            conversation.id ===
            activeConversation.id
              ? {
                  ...conversation,
                  messages:
                    cleanedMessages,
                  updatedAt: now,
                }
              : conversation,
        );

      persistConversations(
        nextConversations,
      );

      setIsSending(true);

      try {
        const answer =
          await requestAiAnswer(
            cleanedMessages,
          );

        const assistantMessage:
          ChatMessage = {
          id:
            createId("message"),

          role:
            "assistant",

          content:
            answer,

          createdAt:
            new Date()
              .toISOString(),
        };

        const finalConversations =
          nextConversations.map(
            (conversation) =>
              conversation.id ===
              activeConversation.id
                ? {
                    ...conversation,

                    messages: [
                      ...conversation
                        .messages,
                      assistantMessage,
                    ],

                    updatedAt:
                      assistantMessage
                        .createdAt,
                  }
                : conversation,
          );

        persistConversations(
          finalConversations,
        );
      } catch (error) {
        const errorText =
          error instanceof Error
            ? error.message
            : "Unable to regenerate response.";

        console.error(
          "AiGO regenerate error:",
          error,
        );

        toast.error(
          errorText,
        );
      } finally {
        setIsSending(false);
      }
    };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="dashboard-page ai-assistant-page">
      <div className="ai-assistant-page__shell">

        {/* =================================================
            SIDEBAR
        ================================================= */}

        <aside
          className={[
            "ai-assistant-page__sidebar",

            isSidebarOpen
              ? "ai-assistant-page__sidebar--open"
              : "ai-assistant-page__sidebar--closed",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div className="ai-assistant-page__sidebar-top">
            <div className="ai-assistant-page__sidebar-brand">
              <div className="aigo-mini">
                <span className="aigo-mini__antenna" />

                <span className="aigo-mini__head">
                  <i />
                  <i />
                </span>
              </div>

              <div>
                <small>
                  AiGONIC intelligence
                </small>

                <strong>
                  AiGO Assistant
                </strong>
              </div>
            </div>

            <button
              type="button"
              className="ai-assistant-page__sidebar-toggle"
              aria-label="Toggle AI chat history"
              onClick={() =>
                setIsSidebarOpen(
                  (value) =>
                    !value,
                )
              }
            >
              {isSidebarOpen ? (
                <PanelLeftClose
                  size={19}
                  aria-hidden="true"
                />
              ) : (
                <PanelLeftOpen
                  size={19}
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          {isSidebarOpen && (
            <>
              <SmartButton
                type="button"
                size="md"
                variant="arrow"
                fullWidth
                leftIcon={
                  <Plus
                    size={18}
                    aria-hidden="true"
                  />
                }
                onClick={
                  handleNewConversation
                }
              >
                New conversation
              </SmartButton>

              <div className="ai-assistant-page__history-search">
                <Search
                  size={17}
                  aria-hidden="true"
                />

                <input
                  type="search"
                  placeholder="Search conversations..."
                  value={
                    searchQuery
                  }
                  onChange={(
                    event,
                  ) =>
                    setSearchQuery(
                      event.target
                        .value,
                    )
                  }
                />

                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear conversation search"
                    onClick={() =>
                      setSearchQuery(
                        "",
                      )
                    }
                  >
                    <X
                      size={15}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>

              <div className="ai-assistant-page__history-heading">
                <History
                  size={15}
                  aria-hidden="true"
                />

                Conversation history
              </div>

              <div className="ai-assistant-page__conversation-list">
                {filteredConversations.map(
                  (
                    conversation,
                  ) => (
                    <article
                      key={
                        conversation.id
                      }
                      className={
                        conversation.id ===
                        activeConversationId
                          ? "ai-assistant-page__conversation ai-assistant-page__conversation--active"
                          : "ai-assistant-page__conversation"
                      }
                    >
                      <button
                        type="button"
                        className="ai-assistant-page__conversation-main"
                        onClick={() =>
                          setActiveConversationId(
                            conversation.id,
                          )
                        }
                      >
                        <span>
                          <MessageCircle
                            size={17}
                            aria-hidden="true"
                          />
                        </span>

                        <div>
                          <strong>
                            {
                              conversation.title
                            }
                          </strong>

                          <small>
                            {formatConversationDate(
                              conversation.updatedAt,
                            )}
                          </small>
                        </div>
                      </button>

                      <div className="ai-assistant-page__conversation-actions">
                        <button
                          type="button"
                          aria-label={
                            conversation.isPinned
                              ? "Unpin conversation"
                              : "Pin conversation"
                          }
                          onClick={() =>
                            handleTogglePin(
                              conversation.id,
                            )
                          }
                        >
                          <Pin
                            size={14}
                            aria-hidden="true"
                          />
                        </button>

                        <button
                          type="button"
                          aria-label="Delete conversation"
                          onClick={() =>
                            handleDeleteConversation(
                              conversation.id,
                            )
                          }
                        >
                          <Trash2
                            size={14}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </article>
                  ),
                )}
              </div>
            </>
          )}
        </aside>

        {/* =================================================
            MAIN WORKSPACE
        ================================================= */}

        <main className="ai-assistant-page__workspace">
          <header className="ai-assistant-page__workspace-header">
            <div>
              <span>
                <Sparkles
                  size={15}
                  aria-hidden="true"
                />

                Smart business copilot
              </span>

              <h1>
                Ask AiGO anything
              </h1>

              <p>
                Ask AiGO about your SmartTap
                cards, leads, customers,
                appointments, follow-ups and
                business status.
              </p>
            </div>

            <div className="ai-assistant-page__workspace-actions">
              <button
                type="button"
                aria-label="Regenerate latest response"
                disabled={
                  isSending ||
                  !activeConversation
                    ?.messages
                    .length
                }
                onClick={() =>
                  void handleRegenerate()
                }
              >
                <RefreshCw
                  size={17}
                  aria-hidden="true"
                />

                Regenerate
              </button>

              <button
                type="button"
                aria-label="Clear conversation"
                disabled={
                  !activeConversation
                    ?.messages
                    .length
                }
                onClick={
                  handleClearConversation
                }
              >
                <Trash2
                  size={17}
                  aria-hidden="true"
                />

                Clear
              </button>
            </div>
          </header>

          {/* =================================================
              CHAT
          ================================================= */}

          <section className="ai-assistant-page__chat-card">
            <div
              ref={
                messagesContainerRef
              }
              className="ai-assistant-page__messages"
            >
              {activeConversation &&
              activeConversation.messages
                .length > 0 ? (
                activeConversation.messages.map(
                  (message) => (
                    <article
                      key={
                        message.id
                      }
                      className={`ai-assistant-page__message ai-assistant-page__message--${message.role}`}
                    >
                      <div className="ai-assistant-page__message-avatar">
                        {message.role ===
                        "assistant" ? (
                          <div className="aigo-avatar">
                            <span className="aigo-avatar__antenna" />

                            <span className="aigo-avatar__head">
                              <i />
                              <i />
                              <b />
                            </span>
                          </div>
                        ) : (
                          <UserRound
                            size={20}
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="ai-assistant-page__message-body">
                        <header>
                          <strong>
                            {message.role ===
                            "assistant"
                              ? "AiGO"
                              : "You"}
                          </strong>

                          <small>
                            {formatTime(
                              message.createdAt,
                            )}
                          </small>
                        </header>

                        <p>
                          {
                            message.content
                          }
                        </p>

                        {message.role ===
                          "assistant" && (
                          <footer>
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyMessage(
                                  message,
                                )
                              }
                            >
                              {copiedMessageId ===
                              message.id ? (
                                <Check
                                  size={15}
                                  aria-hidden="true"
                                />
                              ) : (
                                <Copy
                                  size={15}
                                  aria-hidden="true"
                                />
                              )}

                              {copiedMessageId ===
                              message.id
                                ? "Copied"
                                : "Copy"}
                            </button>
                          </footer>
                        )}
                      </div>
                    </article>
                  ),
                )
              ) : (
                <div className="ai-assistant-page__welcome">
                  <div className="aigo-hero">
                    <span className="aigo-hero__glow" />

                    <span className="aigo-hero__antenna">
                      <i />
                    </span>

                    <span className="aigo-hero__ears">
                      <i />
                      <i />
                    </span>

                    <span className="aigo-hero__head">
                      <i className="aigo-hero__eye" />
                      <i className="aigo-hero__eye" />
                      <b className="aigo-hero__smile" />
                      <em />
                    </span>

                    <span className="aigo-hero__body">
                      <Sparkles
                        size={23}
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  <span>
                    AiGO is ready
                  </span>

                  <h2>
                    Your SmartTap business
                    copilot is ready.
                  </h2>

                  <p>
                    Ask AiGO about CRM status,
                    leads, customers,
                    appointments, follow-ups
                    or SmartTap cards.
                  </p>

                  <div className="ai-assistant-page__prompt-grid">
                    {PROMPT_TEMPLATES.map(
                      (
                        template,
                      ) => {
                        const Icon =
                          template.icon;

                        return (
                          <button
                            key={
                              template.id
                            }
                            type="button"
                            onClick={() =>
                              void sendMessage(
                                template.prompt,
                              )
                            }
                          >
                            <span>
                              <Icon
                                size={20}
                                aria-hidden="true"
                              />
                            </span>

                            <div>
                              <strong>
                                {
                                  template.title
                                }
                              </strong>

                              <small>
                                {
                                  template.description
                                }
                              </small>
                            </div>

                            <ChevronLeft
                              size={17}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>
              )}

              {isSending && (
                <article className="ai-assistant-page__message ai-assistant-page__message--assistant">
                  <div className="ai-assistant-page__message-avatar">
                    <div className="aigo-avatar">
                      <span className="aigo-avatar__antenna" />

                      <span className="aigo-avatar__head">
                        <i />
                        <i />
                        <b />
                      </span>
                    </div>
                  </div>

                  <div className="ai-assistant-page__message-body">
                    <header>
                      <strong>
                        AiGO
                      </strong>

                      <small>
                        Thinking
                      </small>
                    </header>

                    <div className="ai-assistant-page__typing">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                </article>
              )}
            </div>

            {/* =================================================
                COMPOSER
            ================================================= */}

            <form
              className="ai-assistant-page__composer"
              onSubmit={
                handleSubmit
              }
            >
              <div className="ai-assistant-page__composer-box">
                <div className="ai-assistant-page__composer-icon">
                  <WandSparkles
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <textarea
                  ref={
                    textareaRef
                  }
                  rows={1}
                  placeholder="Ask AiGO about your SmartTap business..."
                  value={
                    messageInput
                  }
                  disabled={
                    isSending
                  }
                  onChange={(
                    event,
                  ) =>
                    setMessageInput(
                      event.target
                        .value,
                    )
                  }
                  onKeyDown={
                    handleTextareaKeyDown
                  }
                />

                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={
                    !messageInput.trim() ||
                    isSending
                  }
                >
                  {isSending ? (
                    <LoaderCircle
                      size={20}
                      className="ai-assistant-page__send-loader"
                      aria-hidden="true"
                    />
                  ) : (
                    <Send
                      size={20}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              <p>
                AiGO reads your SmartTap CRM
                information from the backend.
                Review important information
                before using it.
              </p>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
}