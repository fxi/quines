setInterval(             // Repeat funtion each n [ms] ( set at the end )
  f=                     // Save callback in variable "f"
  H                      // Use the H argument as the first letter of the greeting
  /*appy New Year*/      // Use comment to display the rest of the greeting
  =>{                    // Arrow function
  for(                   // Loop
                         // - INIT
  i=0,                   // Start at 0
  w=19,                  // Width of the message
  b=30583,               // Save the top row of 2022 ( binary )
  t++,                   // Increment time ( for scroll )
  o=``,                  // Reset output HTML
  l=f+o;                 // Save the function as string
                         // - END CONDITION
  i<l.length;            // Continue the loop until the end of the string
                         // - INCREMENT
  o+=(                   // Append each token to the string
  l[i++]+(i%w?``:`\n`)   // Add character and new line each 19 characters ( w value )
  ).fontcolor(           // Create <font> tag and set color ( deprecated )
  !(                     // falsy gives green color
  [b,17492,30551,4433,b] // 2022 in 5 rows ( binary encoded in integer )
  [i/w+t&7]&1<<i%w-3)    // Select 0/1 using bitwise operation:
                         // i/w = line, 
                         // i%w = column, 
                         // t&7  time shifting (scroll effect) => select the line
                         // &1<<i%w-3 convert to binary + shift => select the column
  &&H));                 // Use undefined value from H variable gives magenta color
  p.innerHTML=o          // update HTML using <pre> tag id, which is globally available
  /**/                   // Added 4 more characters to make it square.
  },t=500)               // Repeat each 500ms and declare t global variable
