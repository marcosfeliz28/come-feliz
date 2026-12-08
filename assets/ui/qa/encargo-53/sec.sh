source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
a shell dumpsys window windows | awk '/Window #[0-9]+ Window\{[^ ]+ u0 com.marcosfeliz.comefeliz.qa\/com.marcosfeliz.comefeliz.qa.MainActivity\}/{f=1} f&&/fl=/{print; exit}' | grep -o "fl=.*" | cut -c1-200
