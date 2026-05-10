import React, { useEffect, useState, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../auth/axiosInstance";
import QuestionCard from "./QuestionCard";
import Timer from "./Timer";
import NavigationButtons from "./NavigationButtons";
import ProgressBar from "./ProgressBar";
// import QuestionNavigationPanel from "./QuestionNavigationPanel";
import "./css/TestPage.css";
import QuestionPalette from "./QuestionPalette";
const TestPage = () => {
  const { domain, level } = useParams();
  const location = useLocation();
  const examId = location.state?.examId || localStorage.getItem("examId");
  const [questions, setQuestions] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [visited, setVisited] = useState({});
  const [flagged, setFlagged] = useState({});
  const tabSwitchCount = useRef(0);
  const devToolCount = useRef(0);
  const [devToolsDetected, setDevToolsDetected] = useState(false);
  const answersRef = useRef({});
  const timeRef = useRef(0);
  const [examEndTime, setExamEndTime] = useState(null);

  useEffect(() => {
    const fullscreenExitCount = { current: 0 };
    const requestFullscreen = async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
      } catch (err) {
        toast.error("Unable to enter fullscreen mode.");
      }
    };
    requestFullscreen();

    // --- Fullscreen change detection ---
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        fullscreenExitCount.current += 1;
        toast.error(
          `You exited fullscreen! Warning (${fullscreenExitCount.current})`,
        );

        if (fullscreenExitCount.current >= 30) {
          toast.error("Fullscreen violation limit reached. Submitting exam.");
          handleSubmit();
        }
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    // --- Tab switch detection ---
    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitchCount.current += 1;
        toast.error(`Tab switch detected! (${tabSwitchCount.current})`);

        if (tabSwitchCount.current >= 20) {
          toast.error("Multiple tab switches detected. Submitting exam.");
          handleSubmit();
        }
      } else {
        toast("Returned to exam tab");
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // --- DevTools detection ---
    const detectDevTools = () => {
      const threshold = 160;

      const isDocked =
        window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold;

      const isUndocked = window.devtools?.isOpen; // (not reliable alone)

      if (isDocked || isUndocked) {
        if (!devToolsDetected) {
          setDevToolsDetected(true);
          devToolCount.current += 1;

          toast.error(`DevTools detected (${devToolCount.current})`);

          if (devToolCount.current >= 5) {
            handleSubmit();
          }
        }
      } else {
        setDevToolsDetected(false);
      }
    };
    const devToolsInterval = setInterval(detectDevTools, 1500);
    const detectDebugger = () => {
      const start = performance.now();
      debugger;
      const end = performance.now();

      if (end - start > 100) {
        devToolCount.current += 1;
        toast.error(`DevTools detected (${devToolCount.current})`);

        if (devToolCount.current >= 20) {
          handleSubmit();
        }
      }
    };

    const debuggerInterval = setInterval(detectDebugger, 2000);
    // --- Cleanup ---
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(devToolsInterval);
      clearInterval(debuggerInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // runs only once

  useEffect(() => {
    if (!examId) {
      toast.error("Exam not started properly!");
      navigate("/UserDashboard");
    }
  }, [examId, navigate]);
  useEffect(() => {
    setVisited((prev) => ({
      ...prev,
      [currentStep]: true,
    }));
  }, [currentStep]);
  const toggleFlag = (id) => {
    setFlagged((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    const examState = {
      answers,
      currentStep,
      timeLeft,
      visited,
      flagged,
    };

    localStorage.setItem("examState", JSON.stringify(examState));
  }, [answers, currentStep, timeLeft, visited, flagged]);
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.get(`/api/exam/${examId}`);
        const data = res.data.questions;

        setQuestions(data);
        console.log("exam timing set control", res);

        console.log("exam timing set control", res.data.endTime);
        setExamEndTime(res.data.endTime); // 🔥 THIS WAS MISSING
        const saved = localStorage.getItem("examState");

        if (saved) {
          const parsed = JSON.parse(saved);

          setAnswers(parsed.answers || {});
          setCurrentStep(parsed.currentStep || 0);
          // setTimeLeft(parsed.timeLeft || totalTime);
          setVisited(parsed.visited || {});
          setFlagged(parsed.flagged || {});
        }
      } catch {
        toast.error("Failed to load questions");
      }
    };
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain, level]);
  useEffect(() => {
    if (!examEndTime) return;

    console.log("✅ examEndTime received:", examEndTime);
    console.log("🕒 examEndTime (ms):", new Date(examEndTime).getTime());

    const updateTime = () => {
      const now = Date.now();
      const end = new Date(examEndTime).getTime();

      const remaining = Math.max(Math.floor((end - now) / 1000), 0);

      console.log("⏱ NOW:", new Date(now).toISOString());
      console.log("🎯 END:", new Date(end).toISOString());
      console.log("⌛ Remaining (sec):", remaining);

      setTimeLeft(remaining);

      // 🔥 handle submit when time is over
      if (remaining <= 0 && !submitted) {
        console.log("🚨 Time reached 0 → submitting exam");
        handleSubmit();
      }
    };

    updateTime(); // initial run

    const interval = setInterval(updateTime, 1000);

    return () => {
      console.log("🧹 Clearing timer interval");
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examEndTime]);

  const handleAnswerSelect = (qid, ans) => {
    setAnswers((prev) => ({
      ...prev,
      [qid]: ans,
    }));

    // 🔥 optional instant save
    // saveProgress();
  };
  const handleNext = async () => {
    await saveProgress(); // ✅ save before moving
    setCurrentStep((s) => s + 1);
  };
  const handlePrev = async () => {
    await saveProgress();
    setCurrentStep((s) => s - 1);
  };
  const handleJump = async (step) => {
    await saveProgress();
    setCurrentStep(step);
  };
  const handleSubmit = async () => {
    if (submitted) return;
    setSubmitted(true);
    console.log("🚨 SUBMIT TRIGGERED");
    console.trace();
    try {
      const score = questions.filter(
        (q) => answers[q._id] === q.correctAnswer,
      ).length;
      await api.post(`/api/exam/submit/${examId}`, { answers, score });
      localStorage.removeItem("examId");
      localStorage.removeItem("examState");

      navigate("/result", { state: { questions, answers } });
    } catch {
      toast.error("Failed to submit exam");
    }
  };
  useEffect(() => {
    const blockBack = () => {
      window.history.pushState(null, "", window.location.href);
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", blockBack);

    return () => window.removeEventListener("popstate", blockBack);
  }, []);
  useEffect(() => {
    const preventCopy = (e) => e.preventDefault();

    document.addEventListener("copy", preventCopy);
    document.addEventListener("paste", preventCopy);
    document.addEventListener("contextmenu", preventCopy);

    return () => {
      document.removeEventListener("copy", preventCopy);
      document.removeEventListener("paste", preventCopy);
      document.removeEventListener("contextmenu", preventCopy);
    };
  }, []);
  useEffect(() => {
    answersRef.current = answers;
    timeRef.current = timeLeft;
  }, [answers, timeLeft]);
  const saveProgress = async () => {
    try {
      await api.post(`/api/exam/autosave/${examId}`, {
        answers: answersRef.current,
        timeLeft: timeRef.current,
      });
      console.log("Saved!");
    } catch (err) {
      console.log("Autosave failed");
    }
  };
  useEffect(() => {
    const handleUnload = () => {
      navigator.sendBeacon(
        `/api/exam/autosave/${examId}`,
        JSON.stringify({
          answers: answersRef.current,
          timeLeft: timeRef.current,
        }),
      );
    };

    window.addEventListener("beforeunload", handleUnload);

    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [examId]);
  useEffect(() => {
    if (!examId) return;

    console.log("Starting autosave with examId:", examId);
    const autoSave = setInterval(async () => {
      try {
        const result = await api.post(`/api/exam/autosave/${examId}`, {
          answers: answersRef.current,
          timeLeft: timeRef.current,
        });
        console.log("Sending answers:", answersRef.current);
        console.log("auto", result, answers);
      } catch (err) {
        console.log("Auto save failed");
      }
    }, 500000);

    return () => clearInterval(autoSave);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId]);
  if (questions.length === 0) return <p>Loading questions...</p>;

  return (
    <div className="container">
      <h2>
        {domain} Level {level} Test
      </h2>
      <Timer
        timeLeft={timeLeft}
        onTimeOut={() => {
          if (timeLeft > 0) return;
          handleSubmit();
        }}
      />{" "}
      <ProgressBar currentStep={currentStep} totalSteps={questions.length} />
      {/* <QuestionNavigationPanel
        totalSteps={questions.length}
        currentStep={currentStep}
        answers={answers}
        visited={visited}
        onJump={handleJump}
        questions={questions}
        flagged={flagged}
      /> */}{" "}
      <NavigationButtons
        currentStep={currentStep}
        totalSteps={questions.length}
        onPrev={handlePrev}
        onNext={handleNext}
        onSubmit={handleSubmit}
      />
      <div className="exam-layout">
        <div className="exam-main">
          <QuestionCard
            questionData={questions[currentStep]}
            selectedAnswer={answers[questions[currentStep]._id]}
            onAnswerSelect={handleAnswerSelect}
            toggleFlag={toggleFlag}
            flagged={flagged}
            mode="test"
            currentStep={currentStep}
            totalSteps={questions.length}
            onPrev={handlePrev}
            onNext={handleNext}
            onSubmit={handleSubmit}
          />
        </div>

        <div className="exam-sidebar">
          <QuestionPalette
            questions={questions}
            answers={answers}
            visited={visited}
            currentStep={currentStep}
            flagged={flagged}
            onJump={handleJump}
          />
        </div>
      </div>
      {/* <NavigationButtons
        currentStep={currentStep}
        totalSteps={questions.length}
        onPrev={handlePrev}
        onNext={handleNext}
        onSubmit={handleSubmit}
      /> */}
    </div>
  );
};

export default TestPage;
