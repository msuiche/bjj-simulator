// Instructional videos linked from the Learn panel, keyed by position or submission id.
// Each link was checked against YouTube when it was added (title and channel as YouTube reports them).
// Positions without an entry fall back to a video search.
export const VIDEOS = {
  standing: { url: 'https://www.youtube.com/watch?v=tgIXxV6Ax1o', title: 'Effective Double Leg Takedown for BJJ Beginners (No Knee Drop!)', channel: 'Chewjitsu' },
  closedGuard: { url: 'https://www.youtube.com/watch?v=ypi3ie6hKTI', title: 'John Danaher Explains Closed Guard Fundamentals', channel: 'Bernardo Faria BJJ Fanatics' },
  openGuard: { url: 'https://www.youtube.com/watch?v=IdWBLZK9o-0', title: 'Open Guard Advice for Beginners', channel: 'Stephan Kesting' },
  butterflyGuard: { url: 'https://www.youtube.com/watch?v=O4QSLdgxx8U', title: 'Understanding the BUTTERFLY GUARD in Jiu Jitsu', channel: 'Brandon Mccaghren' },
  halfGuard: { url: 'https://www.youtube.com/watch?v=Lu8SLlvtdxc', title: 'Half Guard - Beginner\'s Fundamentals - www.gracienewjersey.com - Professor David Adiv', channel: 'Fighterzone' },
  octopusGuard: { url: 'https://www.youtube.com/watch?v=EULMFdfiUak', title: 'Octopus Guard from Eduardo Telles Black Belt', channel: 'Bristol Jiu Jitsu' },
  kimuraGrip: { url: 'https://www.youtube.com/watch?v=U-D5QZJJJiE', title: 'One of the MOST IMPORTANT Kimura Trap Concepts to Know by Jason Scully', channel: 'The Grapplers Guide by Jason Scully' },
  turtle: { url: 'https://www.youtube.com/watch?v=jtUBFTbHMOk', title: 'Attacking Turtle Position in BJJ: Side Breakdown (No Gi Jiu-Jitsu)', channel: 'Brian Glick' },
  sideControl: { url: 'https://www.youtube.com/watch?v=VF8GrJdysv0', title: '5 Fundamental Side Control Positions in BJJ You Should Know', channel: 'Chewjitsu' },
  northSouth: { url: 'https://www.youtube.com/watch?v=7yLV8MRp6Vc', title: 'North South Position Details | Tips for Crushing Pressure', channel: 'Gold BJJ' },
  kneeOnBelly: { url: 'https://www.youtube.com/watch?v=rM3kDgYYIYg', title: 'Brazilian Jiu-Jitsu - Advanced Basics - Knee On Stomach Transitions and Control - Firas Zahabi', channel: 'Tristar Gym' },
  mount: { url: 'https://www.youtube.com/watch?v=uUwx477ZKjQ', title: 'How To Not Lose The Mount In Brazilian Jiu Jitsu by Bernardo Faria', channel: 'Bernardo Faria BJJ Fanatics' },
  backControl: { url: 'https://www.youtube.com/watch?v=N_rQ0kuir6E', title: 'Seatbelt Control, Taking the Back, Rear Naked Choke', channel: 'MGInActionOnline' },
  rnc: { url: 'https://www.youtube.com/watch?v=l8-JI7NND3E', title: 'How To Perform The Perfect Rear Naked Choke by John Danaher', channel: 'Bernardo Faria BJJ Fanatics' },
  armbar: { url: 'https://www.youtube.com/watch?v=7fQ4htv0e4Y', title: 'BJJ Advanced Basics - Armbar from the Mount - Firas Zahabi', channel: 'Tristar Gym' },
  americana: { url: 'https://www.youtube.com/watch?v=5M1wkbaOYUM', title: 'Americana Lock From Mount by Andre Galvao', channel: 'BJJ Fanatics' },
  kimura: { url: 'https://www.youtube.com/watch?v=S66HNbNkso8', title: 'Kimura attack from side control with the option to arm bar - Andre Galvao', channel: 'Atos Jiu-Jitsu HQ | World\'s Best BJJ Academy - Home Page' },
  triangle: { url: 'https://www.youtube.com/watch?v=5KUy7lITTs4', title: 'How to do the Triangle Choke from Closed Guard + Bonus Armbar/BJJ', channel: 'BALANCE JIU JITSU' },
  guillotine: { url: 'https://www.youtube.com/watch?v=lYhqGFkz7Ew', title: 'Guillotine - Critical Points to Finish by Garry Tonon', channel: 'BJJ Fanatics' },
  nsChoke: { url: 'https://www.youtube.com/watch?v=RayCfksjkzg', title: 'North South Choke Variations by Andre Galvao', channel: 'BJJ Fanatics' },
  armTriangle: { url: 'https://www.youtube.com/watch?v=VVo66hr8MTI', title: 'Arm Triangle Choke from mount', channel: 'Chewjitsu' },
  bowAndArrow: { url: 'https://www.youtube.com/watch?v=_CAPhaAMm1U', title: 'How to Make the Bow and Arrow Choke As Powerful as Possible!', channel: 'Stephan Kesting' },
  collarChoke: { url: 'https://www.youtube.com/watch?v=8wLWTw8G0c0', title: 'ROGER GRACIE Shows How To Do the Perfect Cross Choke From Mount', channel: 'Bernardo Faria BJJ Fanatics' },
  ankleLock: { url: 'https://www.youtube.com/watch?v=iQ1uZz4ndes', title: 'Ankle Lock By Heath Pedigo', channel: 'Daisy Fresh' },
  omoplata: { url: 'https://www.youtube.com/watch?v=mFGVj3KPP94', title: 'Closed Guard Omoplata Fundamentals', channel: 'Jiu Jitsu Brotherhood' },
  kimuraGuard: { url: 'https://www.youtube.com/watch?v=7lQ8eiYh-5w', title: 'Kimura from Closed Guard by Roy Dean', channel: 'BJJ Fanatics' },
};

export const searchUrl = (query) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} bjj technique`)}`;
