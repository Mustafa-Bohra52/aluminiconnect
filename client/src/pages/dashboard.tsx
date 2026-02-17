import { useState } from "react";
import { useStore, Alumni } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Briefcase, Linkedin, Mail, Phone } from "lucide-react";

export default function Dashboard() {
  const { alumni } = useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [batchFilter, setBatchFilter] = useState<string>("all");

  // Get unique cities and batches for filters
  const cities = Array.from(new Set(alumni.map(a => a.city))).sort();
  const batches = Array.from(new Set(alumni.map(a => a.batch))).sort().reverse();

  // Filter logic
  const filteredAlumni = alumni.filter(alum => {
    const matchesSearch = alum.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          alum.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          alum.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCity = cityFilter === "all" || alum.city === cityFilter;
    const matchesBatch = batchFilter === "all" || alum.batch === batchFilter;
    
    return matchesSearch && matchesCity && matchesBatch;
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Alumni Directory</h1>
        <p className="text-muted-foreground mt-2">
          Browse and connect with {alumni.length} verified alumni from your college.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-card p-4 rounded-lg border shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, company, or role..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full md:w-48">
          <Select value={cityFilter} onValueChange={setCityFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by City" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cities</SelectItem>
              {cities.map(city => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full md:w-48">
          <Select value={batchFilter} onValueChange={setBatchFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Batch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Batches</SelectItem>
              {batches.map(batch => (
                <SelectItem key={batch} value={batch}>Batch of {batch}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAlumni.map((alum) => (
          <Card key={alum.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                    <AvatarImage src={alum.avatar} />
                    <AvatarFallback>{alum.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg">{alum.name}</h3>
                    <p className="text-sm text-muted-foreground">{alum.role}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="font-mono text-xs">
                  {alum.batch}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Briefcase className="h-4 w-4 text-primary" />
                <span className="text-foreground font-medium">{alum.company}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{alum.city}</span>
              </div>
              {alum.contactNumber && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{alum.contactNumber}</span>
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-2 border-t bg-muted/20 flex gap-2">
              {alum.linkedinUrl && (
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <a href={alum.linkedinUrl} target="_blank" rel="noopener noreferrer">
                    <Linkedin className="mr-2 h-4 w-4" /> LinkedIn
                  </a>
                </Button>
              )}
              {alum.contactEmail && (
                <Button size="sm" className="flex-1" asChild>
                  <a href={`mailto:${alum.contactEmail}`}>
                    <Mail className="mr-2 h-4 w-4" /> Contact
                  </a>
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredAlumni.length === 0 && (
        <div className="text-center py-12">
          <div className="bg-muted inline-flex p-4 rounded-full mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold mb-2">No alumni found</h3>
          <p className="text-muted-foreground">Try adjusting your filters or search terms.</p>
          <Button 
            variant="link" 
            onClick={() => {
              setSearchTerm("");
              setCityFilter("all");
              setBatchFilter("all");
            }}
          >
            Clear all filters
          </Button>
        </div>
      )}
    </div>
  );
}
