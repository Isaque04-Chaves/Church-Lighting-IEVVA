#include <QCoreApplication>
#include <QFile>
#include <QTextStream>
#include "qlcfixturedef.h"
#include "qlccapability.h"
#include "fixtureutils.h"
int main(int argc,char **argv){QCoreApplication app(argc,argv);QLCFixtureDef def;if(def.loadXML(argv[1])!=QFile::NoError)return 1;auto ch=def.channel("Estrobo");if(!ch)return 2;QTextStream out(stdout);for(int v:{0,1,25,90,180,250,251,255}){int high=200,low=800;int preset=FixtureUtils::shutterTimings(ch,v,high,low);bool continuous=v==0||v>=251;if(preset!=(continuous?QLCCapability::ShutterOpen:QLCCapability::StrobeSlowToFast))return 3;if(!continuous&&(high<=0||low<=0))return 4;out<<v<<" "<<(continuous?"continuous":"strobe")<<" high_ms="<<high<<" low_ms="<<low<<"\n";}return 0;}
