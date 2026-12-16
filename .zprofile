# Z-Shell

#  Author: H. Fürstmann via hfuerstm on MacBook and User hfuerstm
#   _   _      _ _        __        __         _     _ 
#  | | | | ___| | | ___   \ \      / /__  _ __| | __| |
#  | |_| |/ _ \ | |/ _ \   \ \ /\ / / _ \| '__| |/ _` |
#  |  _  |  __/ | | (_) |   \ V  V / (_) | |  | | (_| |
#  |_| |_|\___|_|_|\___/     \_/\_/ \___/|_|  |_|\__,_|
#                                                      
#  hfuerstm@dhcp-wlce099220 Development % 
#  
#  Right from the University Duisburg-Essen in (c) 2026
#
#


# do not sort ;-)

#Homebrew Environment
#eval "$(/opt/homebrew/bin/brew shellenv)"
eval "$(homebrew/bin/brew shellenv)"


echo "HELLO EARTH" 
echo "==========="


HOMEBREW_HOME=/opt/homebrew
DEV="/Users/hfuerstm/Development"
GROOVY5=./groovysdk/5.0.2

JAVA_HOME=$HOMEBREW_HOME/opt/openjdk

GROOVY_HOME=$HOMEBREW_HOME/$GROOVY5
UPLOAD='https://192.168.1.52/:/'
TV_MAC='192.168.1.51'
MAN_HOME=/usr/bin/man

export PATH=$JAVA_HOME/bin:$GROOVY_HOME:$DEV/hf:$PATH

echo "DEVELOPMENT HOME : $DEV" 
echo "JAVA        HOME : $JAVA_HOME"
echo "GROOVY      HOME : $GROOVY_HOME"

alias          cdd='cd ~/Development'
alias          cds='cd ~/Scripts'
alias          cdS='cd ~/Software'
alias          cd2='cd ~/Desktop'
alias          cdD='cd ~/Downloads'
alias           ll='ls -altrG'
alias        packT='cd ~/Desktop/temp:gzip "*":cd'
#alias          ssh='tailscale ssh'
alias          ll2='ls -altr | grep -v drw' # todo egrep 

alias    edit-z-prof='vi ~/.zprofile'   # zsh seems newer on apples
alias    set-profile='. ~/.zprofile'

alias        reboot='sudo /sbin/reboot'

#Open JDK Java binary
alias java-bin='/opt/homebrew/Cellar/openjdk/26.0.1/libexec/openjdk.jdk/Contents/Home/bin/java'
alias java11-bin='~/homebrew/opt/java11/bin/java'

#unused, only ugly sample
alias copy-Dev='mv *.svg *.png *.sic /Users/hfuerstm/Development/resources/:cd $DEV' 1>/dev/null 2>/dev/null
# only for advanced: alias copy-dev='mv * /Users/_140/Development'
# to be continued here


#cd /Users/hfuerstm/Development/

#UUZL-Wetter now
date

#$JAVA_HOME:/java-bin 

#here starts fun! GUI missing
# export DISPLAY=127.0.0.1:0.0
# ./groovyConsole &

#brew status

#todo write an appropriate command here, please
brew update 

#todo only upgrade if last section succeed && user wants to update t.b.d.
if ! pgrep -f "brew" 1>/dev/null 2>&1; 
then
    brew upgrade --no-ask; 
else 
    echo "brew upgrade skipped …";
fi

#set apropriate umask for superuser in z-shell

#I want to find my freeplane notes imediately and therefor I have a find here
#find /Users/$USER -name freeplaneFunctions.mm 2>/dev/null

#echo $USER

##
# Your previous /Users/hfuerstm/.zprofile file was backed up as /Users/hfuerstm/.zprofile.macports-saved_2025-12-31_at_11:52:38
##

# MacPorts Installer addition on 2025-12-31_at_11:52:38: adding an appropriate PATH variable for use with MacPorts.
export PATH="/opt/local/bin:/opt/local/sbin:$PATH"
# Finished adapting your PATH environment variable for use with MacPorts.

#cd /Users/Desktop/0/hfuerstm/tmp:ll ../cow:mkdir -m 1 ente:chmod A=RWX:mkdir ../tmp/ 

echo "USE java11-bin FOR JAVA11 binaries"

#cd /Users/hfuerstm/Development
#
#
PERL_MM_OPT="INSTALL_BASE=$HOME/perl5" cpan local::lib
export $PERL_MM_OPT

# also source .profile - superseads .zprofile then …
. /Users/hfuerstm/.profile

ll2
