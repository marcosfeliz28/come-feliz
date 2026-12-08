where() { dumpu; grep -o 'text="[^"]\{3,30\}"' u$L.xml | sed -n 2,4p | sed 's/text=//g; s/"//g' | tr '\n' ' '; }
